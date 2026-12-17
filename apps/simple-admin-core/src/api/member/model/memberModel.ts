import type {
  MemberInfo as GenMemberInfo,
  ListMembersResp as GenMemberListResp,
} from '#/api/generated/memberComponents';

// 类型真源是 service/member/api/desc/member/member.api：改字段只需改契约再 `pnpm run gen:api-ts`。
// 这里的别名保留既有导出名，视图层无需改动。
export type MemberInfo = GenMemberInfo;
export type ListMembersResp = GenMemberListResp;
