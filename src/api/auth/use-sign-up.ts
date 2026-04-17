import { createMutation } from 'react-query-kit';

import { client } from '../common';

type Variables = {
  email: string;
  name: string;
  password: string;
  passwordConfirmation: string;
};

type Response = Record<string, unknown>;

const signUp = async (variables: Variables) => {
  const { data } = await client({
    url: '/v1/users',
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    data: {
      user: {
        email: variables.email,
        name: variables.name,
        password: variables.password,
        password_confirmation: variables.passwordConfirmation,
      },
    },
  });

  return data;
};

export const useSignUp = createMutation<Response, Variables>({
  mutationFn: (variables) => signUp(variables),
});
