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
import { router } from "expo-router";
import axios from "axios";
import { toast } from "sonner-native";
import { useMutation } from "@tanstack/react-query";


interface SignUpFormData {
  name : string ; 
  email: string;
  password: string;
}

const signupUser = async (userData: SignUpFormData) => {
  try {
    const response = await axios.post(
      `${process.env.EXPO_PUBLIC_API_URL}/api/auth/user-registration`,
      userData
    );

    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.message || "Something went wrong";

      // Handle errors by status
      if (status === 400 || status === 422) {
        throw new Error(message);
      } else if (status === 409) {
        throw new Error(message);
        
      } else if (status && status >= 500) {
        throw new Error(message);
      } else {
        throw new Error("Something went wrong");
      }

      throw new Error(message);
    } else {
      toast.error("Unexpected error");
      throw error;
    }
  }
};
export default function SignUpScreen() {
  const [showPassword, setShowPassword] = React.useState(false);

  const signUpForm = useForm<SignUpFormData>({
    mode: "onChange",
    defaultValues: {
      name : "",
      email: "",
      password: "",
    },
  });
  const handelSignInNavigation = () => {
    router.push("/(routes)/login");
  }

  const signupMutation = useMutation({
  mutationFn: signupUser,
  onSuccess: (data, variables) => {
    router.replace({
      pathname: "/(routes)/signup-otp", 
      params: {
        name: variables.name,
        email: variables.email,
        password: variables.password,
      },
    });
  },
  onError: (error: unknown) => {
    if (axios.isAxiosError(error)) {
      console.log("Signup error:", error.response?.data?.message);
    } else {
      console.error("Unexpected error:", error);
    }
  },
});


const onSignupSubmit = (data: SignUpFormData) => {
  console.log("signup data", data);
  signupMutation.mutate(data);
};

  

  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={tw`flex-1`}
      >
        <ScrollView style={tw`flex-1 px-6`} showsVerticalScrollIndicator={false} >
          {/* Header */}
          <View style={tw`mt-8 mb-4`}>
            <Text
              style={[
                tw`text-3xl text-gray-900 mb-2`,
                { fontFamily: "Poppins-Bold" },
              ]}
            >
              Create Account
            </Text>
            <Text
              style={[tw`text-lg text-gray-500`, { fontFamily: "Poppins-Regular" }]}
            >
             Start Exploring by Creating  your account
            </Text>
          </View>

          {/* Form fields */}
          <View style={tw`gap-2 mt-4`}>
            {/* name field  */}
            <View style={tw`mt-4`}>
                <Text style={[
                  tw`text-gray-900 text-base mb-2`,
                  { fontFamily: "Poppins-Medium" },
                ]}
              >
                Name
              </Text>
                <Controller
                control={signUpForm.control}
                name="name"
                rules={{
                  required: "Name is required",
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={tw.style(
                      `flex-row items-center bg-gray-50 rounded-xl px-4 py-1 border`,
                      signUpForm.formState.errors.name
                        ? `border-red-500`
                        : `border-gray-200`
                    )}
                  >
                    <TextInput
                      style={[
                        tw`ml-3 flex-1 text-base text-gray-900`,
                        { fontFamily: "Poppins-Regular" },
                      ]}
                      placeholder="Enter your name"
                      placeholderTextColor="#9CA3AF"
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value}
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!signupMutation.isPending}
                    />
                  </View>
                )}
              />


            </View>

            {/* Email field */}
            <View>
              <Text
                style={[
                  tw`text-gray-900 text-base mb-2`,
                  { fontFamily: "Poppins-Medium" },
                ]}
              >
                Email
              </Text>
              <Controller
                control={signUpForm.control}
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
                      signUpForm.formState.errors.email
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
                      autoCorrect={false}
                      keyboardType="email-address"
                      textContentType="emailAddress"
                      editable={!signupMutation.isPending}
                    />
                  </View>
                )}
              />
              {signUpForm.formState.errors.email && (
                <Text style={tw`text-red-500 text-sm mt-1`}>
                  {signUpForm.formState.errors.email.message}
                </Text>
              )}
            </View>

            {/* Password field */}
            <View>
              <Text
                style={[
                  tw`text-gray-900 text-base mb-2`,
                  { fontFamily: "Poppins-Medium" },
                ]}
              >
                Password
              </Text>
              <Controller
                control={signUpForm.control}
                name="password"
                rules={{
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters",
                  },
                }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <View
                    style={tw.style(
                      `flex-row items-center bg-gray-50 rounded-xl px-4 py-1 border`,
                      signUpForm.formState.errors.password
                        ? `border-red-500`
                        : `border-gray-200`
                    )}
                  >
                    <Ionicons name="lock-closed-outline" size={20} color="black" />
                    <TextInput
                      style={[
                        tw`ml-3 flex-1 text-base text-gray-900`,
                        { fontFamily: "Poppins-Regular" },
                      ]}
                      placeholder="Enter your password"
                      placeholderTextColor="#9CA3AF"
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry={!showPassword}
                      textContentType="password"
                       editable={!signupMutation.isPending}
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword((prev) => !prev)}
                    >
                      <Ionicons
                        name={showPassword ? "eye-outline" : "eye-off-outline"}
                        size={20}
                        color="black"
                      />
                    </TouchableOpacity>
                  </View>
                )}
              />
              {signUpForm.formState.errors.password && (
                <Text style={tw`text-red-500 text-sm mt-1`}>
                  {signUpForm.formState.errors.password.message}
                </Text>
              )}
            </View>
            

            {/* submit button */}
            <View style={tw`mt-2`}>
                <TouchableOpacity
                onPress={signUpForm.handleSubmit(onSignupSubmit)}

                disabled={!signUpForm.formState.isValid || signupMutation.isPending}
                style={tw` rounded-xl py-4 ${signUpForm.formState.isValid ? "bg-gray-900" : "bg-gray-200"}`}
              >
                <Text
                  style={[
                    tw`text-white text-base text-center`,
                    { fontFamily: "Poppins-Medium" },
                  ]}
                >
                  
                  {signupMutation.isPending ? "Signing up..." : "Sign Up"}
                </Text>
              </TouchableOpacity>
            </View>
           
          </View>
           {/* Divider */}
<View style={tw`flex-row items-center my-4`}>
  {/* Left line */}
  <View style={tw`flex-1 h-px bg-gray-300`} />

  {/* Center text */}
  <Text
    style={[
      tw`mx-4 text-gray-400 text-base`,
      { fontFamily: "Poppins-Medium" },
    ]}
  >
    Or using other method
  </Text>

  {/* Right line */}
  <View style={tw`flex-1 h-px bg-gray-300`} />
</View>
{/* social login buttons */}
<View style={tw`flex-row justify-center gap-2`}>
    <TouchableOpacity
    // onPress={() => router.push('/(tabs)/index')}
    style={tw`flex-1 flex-row items-center justify-center gap-2 bg-gray-50 rounded-xl py-4`}
  >
    <MaterialCommunityIcons name="google" size={20} color="black" />
    <Text
      style={[
        tw`text-gray-900 text-base`,
        { fontFamily: "Poppins-Medium" },
      ]}
    >
     Sign Up With Google
    </Text>
  </TouchableOpacity>
 
</View>

<View style={tw`flex-row justify-center gap-2 mt-2`}>
     <TouchableOpacity
    // onPress={() => router.push('/(tabs)/index')}
    style={tw`flex-1 flex-row items-center justify-center gap-2 bg-gray-50 rounded-xl py-4`}
  > 
    <MaterialCommunityIcons name="facebook" size={20} color="black" />
    <Text
      style={[
        tw`text-gray-900 text-base`,
        { fontFamily: "Poppins-Medium" },
      ]}
    >
     Sign Up With Facebook
    </Text>
  </TouchableOpacity>
</View>

 {/* divider */}
 <View style={tw`h-px bg-gray-300 my-4`} />
 
 {/* sign in  */}
 <View style={tw`flex-row justify-center gap-2`}>
     <TouchableOpacity
    onPress={(handelSignInNavigation)}
    disabled={signupMutation.isPending}
    style={tw`flex-1 flex-row items-center justify-center gap-1 rounded-xl py-4`}
  > 
    <Text
      style={[
        tw`text-gray-900 text-base`,
        { fontFamily: "Poppins-Medium" },
      ]}
    >
      have an account?<Text style={tw`text-blue-500`}>Sign In</Text> 
    </Text>
    </TouchableOpacity>
</View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
