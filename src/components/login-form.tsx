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
  Button,
  ControlledInput,
  Pressable,
  ScrollView,
  Text,
  View,
} from '@/components/ui';
import colors from '@/components/ui/colors';
import { translate } from '@/lib';

const MIN_CHARS = 6;
const MAX_CARD_WIDTH_PX = 340;
const COLUMN_WIDTH_SCREEN_RATIO = 0.88;
const HORIZONTAL_INSET_SCREEN_RATIO = 0.06;

const schema = object({
  email: string({
    required_error: translate('auth.signIn.validation.emailRequired'),
  }).email(translate('auth.signIn.validation.invalidEmail')),
  password: string({
    required_error: translate('auth.signIn.validation.passwordRequired'),
  }).min(MIN_CHARS, translate('auth.signIn.validation.passwordMinChars')),
});

export type FormType = z.infer<typeof schema>;

export type LoginFormProps = {
  isLoading?: boolean;
  onSubmit?: SubmitHandler<FormType>;
};

const logo = require('../../assets/blackmarket-logo.png');
const background = require('../../assets/sing-in-background.jpg');

type PasswordFieldProps = {
  control: Control<FormType>;
};

function PasswordField({ control }: PasswordFieldProps): ReactElement {
  const [visible, setVisible] = useState(false);
  const { field, fieldState } = useController({ control, name: 'password' });

  const toggle = (): void => {
    setVisible((v) => !v);
  };

  return (
    <View className="mb-2">
      <Text
        testID="password-input-label"
        className="mb-1 text-sm font-medium text-black"
      >
        {translate('auth.signIn.fields.password')}
      </Text>
      <View
        className={`flex-row items-center rounded-xl border border-black bg-white px-4 py-0 ${
          fieldState.error ? 'border-danger-600' : ''
        }`}
      >
        <TextInput
          testID="password-input"
          autoCapitalize="none"
          autoComplete="password"
          placeholder={translate('auth.signIn.placeholders.password')}
          placeholderTextColor={colors.neutral[400]}
          secureTextEntry={!visible}
          value={(field.value as string) || ''}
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
        <Text
          testID="password-input-error"
          className="mt-1 text-sm text-danger-400"
        >
          {fieldState.error.message}
        </Text>
      ) : null}
    </View>
  );
}

type LoginCardProps = {
  control: Control<FormType>;
  handleSubmit: UseFormHandleSubmit<FormType>;
  onSubmit: SubmitHandler<FormType>;
  isLoading: boolean;
};

function LoginCard({
  control,
  handleSubmit,
  onSubmit,
  isLoading,
}: LoginCardProps): ReactElement {
  return (
    <View style={styles.card}>
      <Image source={logo} style={styles.logo} contentFit="contain" />
      <View className="mt-2">
        <Text className="mb-1 text-sm font-medium text-black">
          {translate('auth.signIn.fields.email')}
        </Text>
        <ControlledInput
          testID="email-input"
          autoCapitalize="none"
          autoComplete="email"
          control={control}
          name="email"
          placeholder={translate('auth.signIn.placeholders.email')}
          className="mt-0 rounded-xl border border-black bg-white px-4 py-3 font-inter text-base font-medium text-black"
        />
      </View>

      <PasswordField control={control} />

      <Pressable
        testID="login-button"
        disabled={isLoading}
        onPress={handleSubmit(onSubmit)}
        className="mt-2 items-center rounded-xl bg-[#E0E0E0] py-3"
      >
        {isLoading ? (
          <ActivityIndicator color="#171717" />
        ) : (
          <Text className="font-inter text-base font-semibold text-neutral-900">
            {translate('auth.signIn.buttons.login')}
          </Text>
        )}
      </Pressable>

      <Link href="/forgot-password" disabled={isLoading} asChild>
        <Pressable className="mt-3 items-center py-1">
          <Text className="text-center text-base text-[#0056b3]">
            {translate('auth.signIn.forgotPasswordButton')}
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

type SignUpCardProps = {
  isLoading: boolean;
};

function SignUpCard({ isLoading }: SignUpCardProps): ReactElement {
  return (
    <View style={styles.card}>
      <Text className="mb-4 text-center text-base text-black">
        {translate('auth.signIn.newAccount')}
      </Text>
      <Link href="/sign-up" disabled={isLoading} asChild>
        <Button
          testID="sign-up-button"
          variant="outline"
          label={translate('auth.signIn.buttons.signUp')}
          className="border-2 border-black bg-white"
          textClassName="font-bold text-black"
        />
      </Link>
    </View>
  );
}

type LoginFormBodyProps = {
  columnWidth: number;
  horizontalPadding: number;
  control: Control<FormType>;
  handleSubmit: UseFormHandleSubmit<FormType>;
  onSubmit: SubmitHandler<FormType>;
  isLoading: boolean;
};

function LoginFormBody({
  columnWidth,
  horizontalPadding,
  control,
  handleSubmit,
  onSubmit,
  isLoading,
}: LoginFormBodyProps): ReactElement {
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
          <LoginCard
            control={control}
            handleSubmit={handleSubmit}
            onSubmit={onSubmit}
            isLoading={isLoading}
          />
          <SignUpCard isLoading={isLoading} />
        </View>
      </ScrollView>
    </View>
  );
}

export function LoginForm({
  onSubmit = () => {},
  isLoading = false,
}: LoginFormProps): ReactElement {
  const { width } = useWindowDimensions();
  const columnWidth = useMemo(
    () => Math.min(MAX_CARD_WIDTH_PX, width * COLUMN_WIDTH_SCREEN_RATIO),
    [width],
  );
  const horizontalPadding = width * HORIZONTAL_INSET_SCREEN_RATIO;

  const { handleSubmit, control } = useForm<FormType>({
    resolver: zodResolver(schema),
  });

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior="padding"
      keyboardVerticalOffset={10}
    >
      <LoginFormBody
        columnWidth={columnWidth}
        horizontalPadding={horizontalPadding}
        control={control}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        isLoading={isLoading}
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
