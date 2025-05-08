import { request2 } from "utils/request";

export const syncUser = (token) => {
    return request2({
        url: '/users/syncUser',
        method: 'GET',
        headers: {
            token,
        }
    });
}