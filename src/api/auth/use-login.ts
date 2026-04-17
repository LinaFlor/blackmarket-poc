import { createMutation } from 'react-query-kit';

import { client } from '../common';

type Variables = {
  email: string;
  password: string;
};

/** Tokens vienen en headers (Devise Token Auth); el body es el usuario en JSON. */
type Response = Record<string, unknown>;

const login = async (variables: Variables) => {
  const { data } = await client({
    url: '/v1/users/sign_in',
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    data: {
      user: {
        email: variables.email,
        password: variables.password,
      },
    },
  });
  return data;
};

export const useLogin = createMutation<Response, Variables>({
  mutationFn: (variables) => login(variables),
});
