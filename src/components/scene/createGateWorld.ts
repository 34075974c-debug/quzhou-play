import {sitePath} from "@/lib/site-path";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { landmarks, type Landmark, type SceneController, type SceneSettings } from "./scene-types";

import { gateDusk } from "./gateDusk";
import { applyView, frameView, landmarkBounds, type View } from "./landmarkFraming";

type Events = { select: (id: Landmark) => void; progress: (n: number) => void; failed: () => void };
const MODEL = sitePath("/models/environment/mystic-gate.glb");
const FRAME = 16 / 9;
const ids = Object.keys(landmarks) as Landmark[];
const vertexShader = `
  uniform mat4 artCamera;
  varying vec4 artPosition;
  #ifdef CUTOUT
    varying vec2 cutoutUV;
  #endif
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.);
    artPosition = artCamera * world;
    #ifdef CUTOUT
      cutoutUV = uv;
    #endif
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;
const fragmentShader = `
  uniform sampler2D painting;
  uniform float highlight;
  uniform float lightShift;
  varying vec4 artPosition;
  #ifdef CUTOUT
    varying vec2 cutoutUV;
    uniform sampler2D cutout;
    uniform float cutoff;
  #endif
  void main() {
    #ifdef CUTOUT
      if (texture2D(cutout, cutoutUV).a < cutoff) discard;
    #endif
    vec2 uv = artPosition.xy / artPosition.w * .5 + .5;
    vec3 albedo = texture2D(painting, clamp(uv, .0005, .9995)).rgb;
    gl_FragColor = vec4(albedo * (1. + .05 * highlight + lightShift), 1.);
    #include <colorspace_fragment>
  }
`;

function makeMarker(id: Landmark) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas labels unavailable");
  ctx.translate(44, 71);
  ctx.strokeStyle = "#d1b783";
  ctx.fillStyle = "rgba(16,23,21,.78)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(235,213,157,.48)";
  ctx.beginPath(); ctx.arc(0,0,34,-1.57,-.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(0,0,34,1.57,2.85); ctx.stroke();
  ctx.fillStyle = "#f2e6c9";
  ctx.beginPath(); ctx.moveTo(0,-11);ctx.lineTo(8,0);ctx.lineTo(0,11);ctx.lineTo(-8,0);ctx.closePath();ctx.fill();
  ctx.textAlign="left"; ctx.textBaseline="middle"; ctx.font='500 25px "Microsoft YaHei", sans-serif';
  ctx.shadowColor="rgba(0,0,0,1)";ctx.shadowBlur=9;
  ctx.fillText(landmarks[id].name,44,1);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(new T.SpriteMaterial({ map:tex, depthTest:false, depthWrite:false, toneMapped:false }));
  sprite.center.set(44/256,.5);
  sprite.userData.landmark=id;
  sprite.renderOrder=10;
  return sprite;
}

async function sceneResponse(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error(`Scene asset ${response.status}: ${url}`);
  return response;
}

async function loadPainting(url: string, signal: AbortSignal) {
  const blob = await (await sceneResponse(url, signal)).blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    signal.throwIfAborted();
    const texture = new T.Texture(image);
    texture.needsUpdate = true;
    return texture;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function createGateWorld(host: HTMLElement, poster: string, signal: AbortSignal, events: Events): Promise<SceneController> {
  const canvas=document.createElement("canvas");
  const compact=window.matchMedia("(max-width: 700px)").matches;
  // Retain the mobile front frame across compositor snapshots and touch viewport changes.
  // A cleared buffer is transparent so the underlying concept painting stays visible.
  const context=canvas.getContext("webgl2",{alpha:true,antialias:!compact,preserveDrawingBuffer:compact,powerPreference:"low-power"});
  if (!context) throw Error("No WebGL2 context");
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:!compact,preserveDrawingBuffer:compact});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact?1.25:1.6));
  renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene();
  scene.background=new T.Color(0x253442);
  const camera=new T.PerspectiveCamera(40,FRAME,.1,200);
  const reference=new T.PerspectiveCamera(40,FRAME,.1,200);
  // Match the authored gate and road to the fixed perspective of the dusk painting.
  reference.position.set(0,2.05,27);
  reference.projectionMatrix.elements[8]=-.327;
  reference.projectionMatrix.elements[9]=.268;
  reference.projectionMatrixInverse.copy(reference.projectionMatrix).invert();
  reference.updateMatrixWorld();
  const artCamera=new T.Matrix4().multiplyMatrices(reference.projectionMatrix,reference.matrixWorldInverse);
  const materials=new Set<T.Material>();
  const geometries=new Set<T.BufferGeometry>();
  const textures=new Set<T.Texture>();
  const cleanups: (()=>void)[]=[];
  let disposed=false, frame=0, notify=0;
  function remember(model:T.Object3D) {
    model.traverse(obj=>{
      if (!(obj instanceof T.Mesh || obj instanceof T.Sprite))return;
      if (obj instanceof T.Mesh) geometries.add(obj.geometry);
      for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){
        materials.add(m);
        for(const resource of Object.values(m))if(resource instanceof T.Texture)textures.add(resource);
      }
    });
  }
  function dispose(){
    if(disposed)return;
    disposed=true;
    cancelAnimationFrame(frame);clearTimeout(notify);
    for(const fn of cleanups)fn();
    for(const t of textures) {
      t.dispose();
      if(typeof ImageBitmap!=="undefined" && t.image instanceof ImageBitmap)t.image.close();
    }
    for(const m of materials)m.dispose();
    for(const g of geometries)g.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  try {
    const manager = new T.LoadingManager();
    const downloads = new AbortController();
    const stopDownloads = () => { downloads.abort(); manager.abort(); };
    signal.throwIfAborted();
    signal.addEventListener("abort", stopDownloads, { once: true });
    cleanups.push(() => { signal.removeEventListener("abort", stopDownloads); stopDownloads(); });
    const onLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) { stopDownloads(); events.failed(); }
    };
    canvas.addEventListener("webglcontextlost", onLost);
    cleanups.push(() => canvas.removeEventListener("webglcontextlost", onLost));
    const missingTextures = new Set<string>();
    manager.onError = url => missingTextures.add(url);
    manager.onProgress = (_url, loaded, total) => {
      if (!downloads.signal.aborted) events.progress(Math.round(loaded / total * 94));
    };
    const loader = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
    const loadModel = async () => {
      const bytes = await (await sceneResponse(MODEL, downloads.signal)).arrayBuffer();
      downloads.signal.throwIfAborted();
      return loader.parseAsync(bytes, MODEL.slice(0, MODEL.lastIndexOf("/") + 1));
    };
    const ridgeUrl = sitePath("/textures/environment/distant-ridges.webp");
    const [asset, art, ridges] = await Promise.allSettled([
      loadModel(), loadPainting(poster, downloads.signal), loadPainting(ridgeUrl, downloads.signal),
    ]);
    const distantTexture = ridges.status === "fulfilled" ? ridges.value : null;
    if (distantTexture) textures.add(distantTexture);
    else missingTextures.add(ridgeUrl);
    if (asset.status === "fulfilled") remember(asset.value.scene);
    if (art.status === "fulfilled") textures.add(art.value);
    downloads.signal.throwIfAborted();
    if (asset.status !== "fulfilled" || art.status !== "fulfilled") throw Error("Scene assets unavailable");
    const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), compact ? 2 : 8);
    for (const texture of textures) texture.anisotropy = anisotropy;
    const painting=art.value; painting.colorSpace=T.SRGBColorSpace;
    painting.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const projected=new Map<string,T.ShaderMaterial>();
    function artSurface(group:string, physicalMaterial?: T.Material | T.Material[]){
      const mask = physicalMaterial instanceof T.MeshStandardMaterial && physicalMaterial.alphaTest > 0 && physicalMaterial.map ? physicalMaterial : null;
      const key = mask ? group + mask.uuid : group;
      let material=projected.get(key);
      if(!material){
        material=new T.ShaderMaterial({vertexShader,fragmentShader,side:T.DoubleSide,defines:mask?{CUTOUT:1}:{},
          uniforms:{artCamera:{value:artCamera},painting:{value:painting},highlight:{value:0},lightShift:{value:0},cutout:{value:mask?.map},cutoff:{value:mask?.alphaTest}}});
        projected.set(key,material); materials.add(material);
      }
      return material;
    }
    const surfaces:{mesh:T.Mesh;physical:T.Material|T.Material[];art:T.ShaderMaterial}[]=[];
    const pickable:T.Object3D[]=[];
    const regions = new Map<Landmark, T.Box2>();
    const gate=asset.value.scene;
    scene.add(gate);
    for(const child of gate.children){
      const tag=({Gate:"gate",Wall:"wall",Stele:"stele"} as Record<string,Landmark|undefined>)[child.name];
      if (tag) regions.set(tag, landmarkBounds(child, reference, tag));
      child.traverse(obj=>{
        if(!(obj instanceof T.Mesh))return;
        if(tag){obj.userData.landmark=tag;pickable.push(obj);}
        surfaces.push({mesh:obj,physical:obj.material,art:artSurface(tag||"environment", obj.material)});
      });
    }
    // Open archway has no front polygon. A pick face fills just its inner opening.
    const aperture=new T.Mesh(new T.PlaneGeometry(3.35,3.57),new T.MeshBasicMaterial({visible:false}));
    aperture.position.set(0,1.79,2.31);aperture.userData.landmark="gate";pickable.push(aperture);scene.add(aperture);remember(aperture);
    const dusk = gateDusk(T, renderer, scene, distantTexture);
    cleanups.push(dusk.dispose);
    const far = new T.Mesh(new T.PlaneGeometry(400, 240), dusk.sky);
    far.position.set(0, 12, -116);
    scene.add(far);
    remember(far);
    surfaces.push({mesh: far, physical: far.material, art: artSurface("distance")});

    const lamps=[-2.18,2.18].map(x=>{
      const lamp=new T.PointLight(0xff9951,9,8,2);
      lamp.position.set(x,2.80,2.97);scene.add(lamp);return lamp;
    });
    const door=new T.PointLight(0xffa25e,9,7,1.8);door.position.set(0,2,-1);scene.add(door);
    const spriteGroup=new T.Group();scene.add(spriteGroup);
    const markers=ids.map(id=>{
      const sprite=makeMarker(id);
      const {x,y}=landmarks[id];
      const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),reference);
      const z=id==="stele"?13.3:2.58;
      ray.ray.at((z-reference.position.z)/ray.ray.direction.z,sprite.position);
      spriteGroup.add(sprite);remember(sprite);return sprite;
    });
    const points=new Float32Array((compact?8:19)*3);
    for(let i=0;i<points.length;i+=3){
      points[i]=Math.sin(i*4.37)*9;points[i+1]=.85+((i*.87)%4.6);points[i+2]=(i*.63)%17;
    }
    const motesGeometry=new T.BufferGeometry();
    motesGeometry.setAttribute("position",new T.BufferAttribute(points,3));geometries.add(motesGeometry);
    const moteMat=new T.PointsMaterial({color:0xe9d9ae,size:.022,transparent:true,opacity:.36,depthWrite:false});
    materials.add(moteMat);
    const motes=new T.Points(motesGeometry,moteMat);scene.add(motes);
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let active:Landmark|null=null,entering=false,physical=false,hovered:Landmark|null=null;
    let width=1,height=1,dirty=true,lowFrames=0;
    let pan = compact ? .66 : .62;
    let view: View;
    let viewTarget: View;
    function invalidate() {
      dirty = true;
      if (!disposed && !document.hidden && !frame) frame = requestAnimationFrame(render);
    }
    function reframe(snap = false) {
      viewTarget = frameView(width, height, pan, active ? regions.get(active) : undefined);
      if (snap || !view || motion.matches) view = { ...viewTarget };
      invalidate();
    }
    const look=new T.Vector2(),move=new T.Vector2();
    const destination=new T.Vector3(),neutral=reference.position.clone();
    const ray=new T.Raycaster(),mouse=new T.Vector2();
    let down:{x:number;y:number;id:number;pan:number}|null=null;
    const updateMaterials=()=>{
      for(const entry of surfaces)entry.mesh.material=physical?entry.physical:entry.art;
      scene.fog=physical?new T.FogExp2(0x52636e,.013):null;
    };
    updateMaterials();
    function update(s:SceneSettings){
      if(physical!==!!s.materialView){physical=!!s.materialView;updateMaterials();}
      if (active && !s.active && width <= 700) {
        // Keep the chosen landmark within reach after dismissing its sheet.
        const center = regions.get(active)?.getCenter(new T.Vector2());
        const base = frameView(width, height, pan);
        if (center && base.width < 1600) pan = T.MathUtils.clamp((center.x * 1600 - base.width / 2) / (1600 - base.width), 0, 1);
      }
      active=s.active??null;entering=!!s.entering;reframe();
    }
    function focus(id:Landmark){
      if(disposed||entering)return;
      active=id;reframe();clearTimeout(notify);
      notify=window.setTimeout(()=>{if(!disposed)events.select(id);},motion.matches?0:300);
    }
    function resize(){
      width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
      renderer.setSize(width,height,false);
      reframe(true);
    }
    const observer=new ResizeObserver(resize);observer.observe(host);cleanups.push(()=>observer.disconnect());
    const matches=(x:number,y:number)=>{
      const rect=canvas.getBoundingClientRect();
      mouse.set((x-rect.left)/width*2-1,1-(y-rect.top)/height*2);
      ray.setFromCamera(mouse,camera);
      // Sprite targets win only in the actual printed marker area, excluding its transparent margin.
      const pin=ray.intersectObjects(markers,false).find(hit=>hit.uv && hit.uv.y>.24 && hit.uv.y<.75 && hit.uv.x<.74);
      const hit=pin || ray.intersectObjects(pickable,false)[0];
      return hit?.object.userData.landmark as Landmark|undefined;
    };
    const onDown=(event:PointerEvent)=>{if(event.button===0)down={x:event.clientX,y:event.clientY,id:event.pointerId,pan};};
    const onMove=(event:PointerEvent)=>{
      if(down && down.id===event.pointerId){
        if (width <= 700 && !active) {
          const base = frameView(width, height, pan);
          const drag = (event.clientX - down.x) / width;
          pan = T.MathUtils.clamp(down.pan - drag * base.width / Math.max(1, 1600 - base.width), 0, 1);
          reframe(true);
        }
        look.set(T.MathUtils.clamp((event.clientX-down.x)/width*3,-1,1),T.MathUtils.clamp((event.clientY-down.y)/height*3,-1,1));
      }else if(event.pointerType==="mouse"){
        const rect=canvas.getBoundingClientRect();
        look.set((event.clientX-rect.left)/width*2-1,(event.clientY-rect.top)/height*2-1);
      }
      hovered=matches(event.clientX,event.clientY)??null;
      canvas.style.cursor=hovered?"pointer":"grab";invalidate();
    };
    const onUp=(event:PointerEvent)=>{
      if(down && down.id===event.pointerId && Math.hypot(event.clientX-down.x,event.clientY-down.y)<9){
        const hit=matches(event.clientX,event.clientY);if(hit)focus(hit);
      }
      down=null;
    };
    const onLeave=()=>{down=null;look.set(0,0);hovered=null;invalidate();};
    canvas.addEventListener("pointerdown",onDown);canvas.addEventListener("pointermove",onMove);canvas.addEventListener("pointerup",onUp);
    canvas.addEventListener("pointercancel",onLeave);canvas.addEventListener("pointerleave",onLeave);
    cleanups.push(()=>{
      canvas.removeEventListener("pointerdown",onDown);canvas.removeEventListener("pointermove",onMove);canvas.removeEventListener("pointerup",onUp);
      canvas.removeEventListener("pointercancel",onLeave);canvas.removeEventListener("pointerleave",onLeave);
    });
    host.appendChild(canvas);
    const started=performance.now();let last=started;
    camera.position.copy(neutral);
    if (!motion.matches) camera.position.z += .85;
    camera.updateMatrixWorld();
    const vis=()=>{cancelAnimationFrame(frame);frame=0;last=performance.now();invalidate();};
    document.addEventListener("visibilitychange",vis);motion.addEventListener("change",vis);
    cleanups.push(()=>{document.removeEventListener("visibilitychange",vis);motion.removeEventListener("change",vis);});
    function render(now:number){
      frame=0;if(disposed || (document.hidden && now!==started))return;
      const elapsed=Math.max(0,(now-started)/1000),delta=Math.min(.1,Math.max(.001,(now-last)/1000));
      if (!motion.matches) lowFrames = delta > .055 && elapsed > 2 ? lowFrames + 1 : 0;
      if(lowFrames>35 && renderer.getPixelRatio()>1){renderer.setPixelRatio(1);resize();lowFrames=0;}
      last=now;
      const still=motion.matches;
      if(!still || dirty){
        const blend = still ? 1 : 1 - Math.exp(-delta * 7);
        for (const key of ["x", "y", "width", "height"] as const) view[key] = T.MathUtils.lerp(view[key], viewTarget[key], blend);
        applyView(view, camera, reference);
        const t=still?1:Math.min(1,elapsed/1.55);
        const approach=(1-t)**3;
        destination.copy(neutral);
        const target=active?markers[ids.indexOf(active)].position:null;
        if(target){
          destination.x+=T.MathUtils.clamp(target.x * .012, -.08, .08);
          destination.y+=(target.y-2.1)*.014;
          destination.z-=.16;
        }
        if(entering)destination.z-=1.9;
        destination.z+=approach*.85;
        if(still)move.set(0,0);
        else move.lerp(look,1-Math.exp(-delta*4));
        destination.x+=move.x*.17;destination.y-=move.y*.085;
        camera.position.lerp(destination,still?1:1-Math.exp(-delta*5));
        camera.rotation.set(still?0:-move.y*.0015,still?0:-move.x*.003,0);
        camera.updateMatrixWorld();
        const worldPerPixel=2*Math.tan(T.MathUtils.degToRad(20))*(view.height/900)/height;
        markers.forEach((marker,i)=>{
          const labelWidth=width<700?90:112;
          const size=labelWidth*worldPerPixel*(camera.position.z-marker.position.z);
          marker.scale.set(size,size*144/256,1);
          marker.material.opacity=entering?0:active && active!==ids[i] ? .68 : .94;
        });
        projected.forEach((m,key)=>{
          m.uniforms.highlight.value=key===hovered||key===active?1:0;
          m.uniforms.lightShift.value=key==="gate" && !still?Math.sin(elapsed*1.1)*.003:0;
        });
        motes.visible=!still;motes.position.y=Math.sin(elapsed*.23)*.11;motes.rotation.y=Math.sin(elapsed*.14)*.012;
        lamps.forEach((lamp,i)=>{lamp.intensity=still?9:9+Math.sin(elapsed*1.3+i)*.6;});
        renderer.render(scene,camera);dirty=false;
      }
      if (!motion.matches && !frame) frame=requestAnimationFrame(render);
    }
    resize();
    cancelAnimationFrame(frame);
    render(started);
    if (compact) {
      const pixel=new Uint8Array(4);
      context.readPixels(Math.floor(context.drawingBufferWidth*.51), Math.floor(context.drawingBufferHeight*.53), 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
      if (pixel[0]+pixel[1]+pixel[2] < 4 || context.isContextLost()) throw Error("First mobile frame was not rendered");
    }
    return {update,focus,dispose,state:missingTextures.size ? "partial" : "ready"};
  } catch(error){dispose();throw error;}
}
