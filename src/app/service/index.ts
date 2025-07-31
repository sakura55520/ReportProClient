import { request2 } from 'utils/request';

export const syncUser = params => {
  return request2({
    url: `/users/syncUser?userId=${params.userId}&userName=${params.userName}&pwd=${params.pwd}`,
    method: 'GET',
    headers: {
      token: params.token,
    },
  });
};
