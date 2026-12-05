import Link from "next/link";
export default function Brand({href="/play/demo"}:{href?:string}) {
  return <Link href={href} aria-label="衢境 QU QUEST 首页" className="qq-brand">
    <svg viewBox="0 0 58 58" width="46" height="46" fill="none" aria-hidden="true"><g stroke="currentColor" strokeLinejoin="round"><path strokeWidth="1.25" d="m29 2 25 13v28L29 56 4 43V15Z"/><path d="m29 7 20 11v22L29 51 9 40V18Z" opacity=".55"/><path strokeWidth="1.6" d="M12 27c7 0 12-3 17-12 5 9 10 12 17 12l-17 3zM16 29v10m26-10v10M12 40h34M20 30v7m18-7v7M25 40v-6q4-5 8 0v6M22 22h14"/></g></svg>
    <span><strong>QU QUEST <i>衢境</i></strong><small>REAL WORLD CULTURAL ADVENTURE</small></span>
  </Link>;
}

