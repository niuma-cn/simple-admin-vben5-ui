import type { BaseListResp } from '../../model/baseModel';

import type { TokenInfo as GenTokenInfo } from '#/api/generated/coreComponents';

export type TokenInfo = GenTokenInfo & { version: number };
export type ListTokensResp = BaseListResp<TokenInfo>;
