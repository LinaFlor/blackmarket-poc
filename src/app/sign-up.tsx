import React from 'react';
import { showMessage } from 'react-native-flash-message';

import { useSignUp } from '@/api/auth/use-sign-up';
import { getAxiosErrorMessage } from '@/api/common';
import type { SignUpFormProps } from '@/components/sign-up-form';
import { SignUpForm } from '@/components/sign-up-form';
import { FocusAwareStatusBar } from '@/components/ui';

export default function SignUpScreen() {
  const { mutate: signUp, isPending } = useSignUp({
    onError: (error) =>
      showMessage({
        message: getAxiosErrorMessage(error, 'Sign up failed'),
        type: 'danger',
      }),
  });

  const onSubmit: SignUpFormProps['onSubmit'] = (data) => {
    signUp(data);
  };

  return (
    <>
      <FocusAwareStatusBar />
      <SignUpForm onSubmit={onSubmit} isPending={isPending} />
    </>
  );
}
