import Ionicons from '@expo/vector-icons/Ionicons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image, ImageBackground } from 'expo-image';
import { Link } from 'expo-router';
import { type ReactElement, useMemo, useState } from 'react';
import type {
  Control,
  SubmitHandler,
  UseFormHandleSubmit,
} from 'react-hook-form';
import { useController, useForm } from 'react-hook-form';
import {
  I18nManager,
  StyleSheet,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { object, string, type z } from 'zod';

import {
  ActivityIndicator,
  ControlledInput,
  Pressable,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import colors from '@/components/ui/colors';
import { translate } from '@/lib';
import { Env } from '@/lib/env';

const MIN_PASSWORD_LENGTH = 6;
const MAX_CARD_WIDTH_PX = 340;
const COLUMN_WIDTH_SCREEN_RATIO = 0.88;
const HORIZONTAL_INSET_SCREEN_RATIO = 0.06;

const background = require('../../assets/sing-in-background.jpg');
const logo = require('../../assets/blackmarket-logo.png');

const passwordSchema = string({
  required_error: translate('auth.signUp.error.passwordRequired'),
}).min(MIN_PASSWORD_LENGTH, translate('auth.signUp.error.shortPassword'));

const schema = object({
  email: string({
    required_error: translate('auth.signUp.error.emailRequired'),
  }).email(translate('auth.signUp.error.emailInvalid')),
  name: string({
    required_error: translate('auth.signUp.error.nameRequired'),
  }),
  password: passwordSchema,
  passwordConfirmation: string({
    required_error: translate('auth.signUp.error.passwordConfirmationRequired'),
  }),
}).refine((data) => data.password === data.passwordConfirmation, {
  message: translate('auth.signUp.error.passwordsDoNotMatch'),
  path: ['passwordConfirmation'],
});

export type FormType = z.infer<typeof schema>;

export type SignUpFormProps = {
  onSubmit?: SubmitHandler<FormType>;
  isPending?: boolean;
};

type PasswordFieldName = 'password' | 'passwordConfirmation';

type PasswordFieldProps = {
  control: Control<FormType>;
  name: PasswordFieldName;
  label: string;
  testID: string;
  placeholder: string;
};

function PasswordField({
  control,
  name,
  label,
  testID,
  placeholder,
}: PasswordFieldProps): ReactElement {
  const [visible, setVisible] = useState(false);
  const { field, fieldState } = useController({ control, name });

  const toggle = (): void => {
    setVisible((v) => !v);
  };

  return (
    <View className="mb-2">
      <Text className="mb-1 text-sm font-medium text-black">{label}</Text>
      <View
        className={`flex-row items-center rounded-xl border border-black bg-white px-4 py-0 ${
          fieldState.error ? 'border-danger-600' : ''
        }`}
      >
        <TextInput
          testID={testID}
          autoCapitalize="none"
          autoComplete="password"
          placeholder={placeholder}
          placeholderTextColor={colors.neutral[400]}
          secureTextEntry={!visible}
          value={field.value}
          onBlur={field.onBlur}
          onChangeText={field.onChange}
          ref={field.ref}
          className="flex-1 py-3 font-inter text-base font-medium text-black"
          style={{
            writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
            textAlign: I18nManager.isRTL ? 'right' : 'left',
          }}
        />
        <Pressable
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          hitSlop={8}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color="#000000"
          />
        </Pressable>
      </View>
      {fieldState.error?.message ? (
        <Text className="mt-1 text-sm text-danger-400">
          {fieldState.error.message}
        </Text>
      ) : null}
    </View>
  );
}

type SignUpCardProps = {
  control: Control<FormType>;
  handleSubmit: UseFormHandleSubmit<FormType>;
  onSubmit: SubmitHandler<FormType>;
  isPending: boolean;
};

type LabeledInputProps = {
  label: string;
  testID: string;
  autoCapitalize: 'none' | 'words';
  autoComplete: 'email' | 'name';
  control: Control<FormType>;
  name: 'email' | 'name';
  placeholder: string;
};

function LabeledInput({
  label,
  testID,
  autoCapitalize,
  autoComplete,
  control,
  name,
  placeholder,
}: LabeledInputProps): ReactElement {
  return (
    <View className="mt-2">
      <Text className="mb-1 text-sm font-medium text-black">{label}</Text>
      <ControlledInput
        testID={testID}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        control={control}
        name={name}
        placeholder={placeholder}
        className="mt-0 rounded-xl border border-black bg-white px-4 py-3 font-inter text-base font-medium text-black"
      />
    </View>
  );
}

type SignUpSubmitButtonProps = {
  isPending: boolean;
  onPress: () => void;
};

function SignUpSubmitButton({
  isPending,
  onPress,
}: SignUpSubmitButtonProps): ReactElement {
  return (
    <Pressable
      testID="sign-up-button"
      disabled={isPending}
      onPress={onPress}
      className="mt-2 items-center rounded-xl bg-[#E0E0E0] py-3"
    >
      {isPending ? (
        <ActivityIndicator color="#171717" />
      ) : (
        <Text className="font-inter text-base font-semibold text-neutral-900">
          {translate('auth.signUp.signUpButton')}
        </Text>
      )}
    </Pressable>
  );
}

type SignUpPolicyProps = {
  isPending: boolean;
};

function SignUpPolicy({ isPending }: SignUpPolicyProps): ReactElement {
  return (
    <Text className="mt-4 text-center text-sm text-black">
      {translate('auth.signUp.policy.prefix')}{' '}
      <Link
        href={{
          pathname: '/www',
          params: {
            url: Env.TERMS_OF_SERVICE_URL,
            title: translate('auth.signUp.policy.title'),
          },
        }}
        disabled={isPending}
        asChild
      >
        <Text className="font-semibold text-[#0056b3]">
          {translate('auth.signUp.policy.title')}
        </Text>
      </Link>
      {translate('auth.signUp.policy.suffix')}
    </Text>
  );
}

type SignInPromptProps = {
  isPending: boolean;
};

function SignInPrompt({ isPending }: SignInPromptProps): ReactElement {
  return (
    <Text className="mt-4 text-center text-sm text-black">
      {translate('auth.signUp.alreadyHaveAccount')}{' '}
      <Link href="/sign-in" disabled={isPending} asChild>
        <Text className="font-semibold text-[#0056b3]">
          {translate('auth.signUp.signInButton')}
        </Text>
      </Link>
    </Text>
  );
}

function SignUpCard({
  control,
  handleSubmit,
  onSubmit,
  isPending,
}: SignUpCardProps): ReactElement {
  return (
    <View style={styles.card}>
      <Image source={logo} style={styles.logo} contentFit="contain" />

      <LabeledInput
        label={translate('auth.signUp.fields.email')}
        testID="email-input"
        autoCapitalize="none"
        autoComplete="email"
        control={control}
        name="email"
        placeholder={translate('auth.signUp.placeholders.email')}
      />

      <LabeledInput
        label={translate('auth.signUp.fields.name')}
        testID="name-input"
        autoCapitalize="words"
        autoComplete="name"
        control={control}
        name="name"
        placeholder={translate('auth.signUp.placeholders.name')}
      />

      <PasswordField
        control={control}
        name="password"
        testID="password-input"
        label={translate('auth.signUp.fields.password')}
        placeholder={translate('auth.signUp.placeholders.password')}
      />

      <PasswordField
        control={control}
        name="passwordConfirmation"
        testID="password-confirmation-input"
        label={translate('auth.signUp.fields.passwordConfirmation')}
        placeholder={translate('auth.signUp.placeholders.passwordConfirmation')}
      />

      <SignUpSubmitButton
        isPending={isPending}
        onPress={handleSubmit(onSubmit)}
      />
      <SignUpPolicy isPending={isPending} />
      <SignInPrompt isPending={isPending} />
    </View>
  );
}

type SignUpFormBodyProps = {
  columnWidth: number;
  horizontalPadding: number;
  control: Control<FormType>;
  handleSubmit: UseFormHandleSubmit<FormType>;
  onSubmit: SubmitHandler<FormType>;
  isPending: boolean;
};

function SignUpFormBody({
  columnWidth,
  horizontalPadding,
  control,
  handleSubmit,
  onSubmit,
  isPending,
}: SignUpFormBodyProps): ReactElement {
  return (
    <View className="flex-1">
      <ImageBackground
        source={background}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.column, { width: columnWidth }]}>
          <SignUpCard
            control={control}
            handleSubmit={handleSubmit}
            onSubmit={onSubmit}
            isPending={isPending}
          />
        </View>
      </ScrollView>
    </View>
  );
}

export function SignUpForm({
  onSubmit = () => {},
  isPending = false,
}: SignUpFormProps): ReactElement {
  const { width } = useWindowDimensions();
  const columnWidth = useMemo(
    () => Math.min(MAX_CARD_WIDTH_PX, width * COLUMN_WIDTH_SCREEN_RATIO),
    [width],
  );
  const horizontalPadding = width * HORIZONTAL_INSET_SCREEN_RATIO;

  const { handleSubmit, control } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      name: '',
      password: '',
      passwordConfirmation: '',
    },
  });

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      keyboardVerticalOffset={10}
    >
      <SignUpFormBody
        columnWidth={columnWidth}
        horizontalPadding={horizontalPadding}
        control={control}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        isPending={isPending}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 32,
  },
  column: {
    alignSelf: 'center',
    gap: 16,
  },
  card: {
    width: '100%',
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  logo: {
    width: 200,
    height: 56,
    alignSelf: 'center',
  },
});
