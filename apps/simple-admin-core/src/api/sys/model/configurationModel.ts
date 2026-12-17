import type { BaseListResp } from '../../model/baseModel';

import type {
  ConfigurationInfo as GenConfigurationInfo,
  ListConfigurationsReqParams as GenListConfigurationsReqParams,
} from '#/api/generated/coreComponents';

export type ConfigurationInfo = GenConfigurationInfo & {
  version: number;
};

export type ConfigurationListResp = BaseListResp<ConfigurationInfo>;

export type ListConfigurationsReq = GenListConfigurationsReqParams;
