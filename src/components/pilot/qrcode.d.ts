declare module "qrcode" {
  export function toString(text: string, options: {
    type: "svg";
    errorCorrectionLevel: "H";
    margin: number;
    width: number;
  }): Promise<string>;
}