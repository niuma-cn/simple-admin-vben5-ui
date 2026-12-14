// 本地：sys 上传接口已下线（api/sys/upload.ts 为空壳，实际上传走 api/fms/file.ts 的
// requestClient.upload），core .api 无对应类型；fms 的 UploadInfo 属另一服务，不能借用。
export interface UploadInfo {
  name: string;
  url: string;
}

// 本地：泛型响应包装（code/msg/data），生成文件里没有 sys 上传的响应壳。
export interface UploadApiResp {
  msg: string;
  code: number;
  data: UploadInfo;
}
