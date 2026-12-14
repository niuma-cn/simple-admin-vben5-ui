import { type BaseResp } from '#/api/model/baseModel';
import { requestClient } from '#/api/request';

enum Api {
  InitializeMMSDatabase = '/mms-api/init/database',
}

/**
 * @description: initialize the member management service database
 */

// 本地：契约 `/init/database` 返回 InitResp{status}，视图按 BaseResp{code,msg} 消费，形状不同，保留共享壳。
export const initializeMMSDatabase = () => {
  return requestClient.get<BaseResp>(Api.InitializeMMSDatabase);
};
