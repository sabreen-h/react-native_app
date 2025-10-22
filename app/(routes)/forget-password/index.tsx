import React from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Controller, useForm } from "react-hook-form";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import tw from "@/utils/tailwind";
import { useRouter } from "expo-router";

interface ForgetPasswordFormData {
  email: string;
}

export default function ForgetPasswordScreen() {
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const router = useRouter();

  const forgetPasswordForm = useForm<ForgetPasswordFormData>({
    mode: "onChange",
    defaultValues: { email: "" },
  });

  const onForgotPasswordSubmit = (data: ForgetPasswordFormData) => {
    console.log("forgot password data", data);
    setIsSubmitted(true);
  };

  const handleResendEmail = () => {
    const email = forgetPasswordForm.getValues("email");
    if (email) {
      console.log("resend email", email);
    }
  };

  const handleBackToLogin = () => router.back();

  // ✅ Success view
  if (isSubmitted) {
    return (
      <SafeAreaView style={tw`flex-1 bg-white`}>
        <View style={tw`flex-1 justify-center items-center px-6`}>
          <Ionicons name="checkmark-circle" size={64} color="green" />
          <Text
            style={[
              tw`text-2xl text-gray-900 mt-4 mb-2 text-center`,
              { fontFamily: "Poppins-Bold" },
            ]}
          >
            Password Reset Email Sent
          </Text>
          <Text
            style={[
              tw`text-gray-500 text-center mb-6`,
              { fontFamily: "Poppins-Regular" },
            ]}
          >
            Please check your inbox and follow the instructions to reset your password.
          </Text>

          <TouchableOpacity
            onPress={handleResendEmail}
            style={tw`w-full bg-gray-900 rounded-xl py-4`}
          >
            <Text
              style={[
                tw`text-white text-base text-center`,
                { fontFamily: "Poppins-Medium" },
              ]}
            >
              Resend Email
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleBackToLogin} style={tw`mt-4`}>
            <Text
              style={[
                tw`text-blue-500 text-base`,
                { fontFamily: "Poppins-Medium" },
              ]}
            >
              Back to Login
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ✅ Main forgot password form
  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={tw`flex-1`}
      >
        <ScrollView
          style={tw`flex-1 px-6`}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={tw`mt-10 mb-8`}>
            <Text
              style={[
                tw`text-3xl text-gray-900 mb-2`,
                { fontFamily: "Poppins-Bold" },
              ]}
            >
              Forgot Password
            </Text>
            <Text
              style={[
                tw`text-lg text-gray-500`,
                { fontFamily: "Poppins-Regular" },
              ]}
            >
              Enter your email address to receive a password reset link.
            </Text>
          </View>

          {/* Email Field */}
          <View style={tw`mt-2`}>
            <Text
              style={[
                tw`text-gray-900 text-base mb-2`,
                { fontFamily: "Poppins-Medium" },
              ]}
            >
              Email
            </Text>
            <Controller
              control={forgetPasswordForm.control}
              name="email"
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Invalid email address",
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  style={tw.style(
                    `flex-row items-center bg-gray-50 rounded-xl px-4 py-1 border`,
                    forgetPasswordForm.formState.errors.email
                      ? `border-red-500`
                      : `border-gray-200`
                  )}
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={20}
                    color="black"
                  />
                  <TextInput
                    style={[
                      tw`ml-3 flex-1 text-base text-gray-900`,
                      { fontFamily: "Poppins-Regular" },
                    ]}
                    placeholder="Enter your email"
                    placeholderTextColor="#9CA3AF"
                    onChangeText={onChange}
                    onBlur={onBlur}
                    value={value}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                  />
                </View>
              )}
            />
            {forgetPasswordForm.formState.errors.email && (
              <Text style={tw`text-red-500 text-sm mt-1`}>
                {forgetPasswordForm.formState.errors.email.message}
              </Text>
            )}
          </View>

          {/* Submit button */}
          <View style={tw`mt-6`}>
            <TouchableOpacity
              onPress={forgetPasswordForm.handleSubmit(onForgotPasswordSubmit)}
              style={tw.style(
                `rounded-xl py-4`,
                forgetPasswordForm.formState.isValid
                  ? `bg-gray-900`
                  : `bg-gray-200`
              )}
            >
              <Text
                style={[
                  tw`text-white text-base text-center`,
                  { fontFamily: "Poppins-Medium" },
                ]}
              >
                Send Reset Link
              </Text>
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={tw`h-px bg-gray-300 my-8`} />

          {/* Back to Login */}
          <View style={tw`flex-row justify-center`}>
            <TouchableOpacity onPress={handleBackToLogin}>
              <Text
                style={[
                  tw`text-gray-900 text-base`,
                  { fontFamily: "Poppins-Medium" },
                ]}
              >
                Remembered your password?{" "}
                <Text style={tw`text-blue-500`}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
