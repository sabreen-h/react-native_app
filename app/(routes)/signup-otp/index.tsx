import { View, Text, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { router, useGlobalSearchParams } from 'expo-router';
import { TextInput } from 'react-native-gesture-handler';
import { toast } from 'sonner-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '@/utils/tailwind';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

interface VerifyOTPData{
  otp: string;
  name: string;
  email: string;
  password: string;
}

interface ResendOTPData{
  email: string;
  name: string;
  password: string;
}

export default function SignupOptScreen() {
  const [otp , setOtp] = React.useState(["" ,"" ,"",""]);
  const [countDown, setCountDown] = React.useState(60);
  const [canResend, setCanResend] = React.useState(false);

  const { name, email, password } = useGlobalSearchParams<{
  name: string;
  email: string;
  password: string;
}>();

const inputRefs = useRef<(TextInput | null)[]>([]);

// countdown timer effect 
useEffect(() => {
  let timer : NodeJS.Timeout | any;
  if (countDown > 0 && !canResend) {
    timer = setTimeout(() => {
      setCountDown(countDown - 1);
    }, 1000);
  } else  if (countDown === 0){
    setCanResend(true);
  }

  return () => {if (timer )clearTimeout(timer)};;
}, [countDown , canResend]);

//start countdown on component mount 
useEffect(() => {
  setCountDown(60);
  setCanResend(false);
}, []);

  useEffect (() => {
    if(!name || !email || !password){
      toast .error("Missiing Information" , {
        description : "Please provide all information"
      });
      router.back();
      
    } 
  }, [name, email, password]);

  const verifyOtp = async (data: VerifyOTPData) => {
    try {
      const response = await axios.post(
        `${process.env.EXPO_PUBLIC_API_URL}/api/auth/verify-user`,{
          otp: data.otp,
          email: data.email,
          name: data.name,
          password: data.password,},
          {
            timeout: 10000,
          }
              
      );

      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || "Something went wrong";

        // Handle errors by status
          if (status === 400 || status === 422) {
            toast.error(message || "Invalid OTP");
          } else if (status === 404) {
            toast.error(message || "User not found");
          } else if (status && status >= 500) {
            toast.error(message || "Server error");
          } else {
            toast.error("Something went wrong");
          }

        throw new Error(message);
      } else {
        toast.error("Unexpected error");
        throw error;
      }
    }

  };

  // API for resend otp 
  const resendOtp = async (data: ResendOTPData) => {
    try {
      const response = await axios.post(
        `${process.env.EXPO_PUBLIC_API_URL}/api/auth/user-registration`, data,
          {
            timeout: 10000,
          }
              
      );

      return response.data;
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message || "Something went wrong";

        // Handle errors by status
          if (status === 400 || status === 422) {
            toast.error(message || "Invalid OTP");
          } else if (status === 404) {
            toast.error(message || "User not found");
          } else if (status && status >= 500) {
            toast.error(message || "Server error");
          } else {
            toast.error("Something went wrong");
          }

        throw new Error(message);
      } else {
        toast.error("Unexpected error");
        throw error;
      }
    }

  };

  const verifyOTPMutaion = useMutation({
    mutationFn: verifyOtp,
    onSuccess: (data) => {
      toast.success("OTP Verified" , {
        description : "You can now login to your account"
      });
      router.replace("/(routes)/login");
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        console.log("Verify OTP error:", error.response?.data?.message);
      } else {
        console.error("Unexpected error:", error);
      }
    },
  })

  const resendOTPMutation = useMutation({
    mutationFn: resendOtp,
    onSuccess: (data) => {
      toast.success("OTP Resent" , {
        description : "Please check your email"
      });
    },
    onError: (error: unknown) => {
      if (axios.isAxiosError(error)) {
        console.log("Resend OTP error:", error.response?.data?.message);
      } else {
        console.error("Unexpected error:", error);
      }
    },
  })

  const handelOtpChange = (value:string , index:number) => {
    if(value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    // auto focus on next input if value is entered 
    if(value && index < 3){
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handelKeyPress = (key:string , index:number) => {
    // handel backspace go to previous input if current input is empty
    if(key === "Backspace" && !otp[index] &&index > 0){
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = () => {
    // verify otp
    const otpCode = otp.join("");
    if(otpCode.length !== 4){
      toast.error("Invalid OTP" , {
        description : "Please enter a valid OTP"
      });
      return;
    }
    if (!name  || !email || !password){
      toast.error("Missing Information" , {
        description : "Please provide all information"
      });
      return;
    }
    verifyOTPMutaion.mutate({otp: otpCode, name: name, email: email, password: password});


  };

  const handleResendOtp = () => {
    if (!canResend || resendOTPMutation.isPending) return;
    if ( !email ){
      toast.error("Missing Information" , {
        description : "Please provide all information"
      });
      return;
    }
    resendOTPMutation.mutate({name: name, email: email, password: password});
  };

  const handelGoBack = () => {
    router.back();
  };

  //auto-foucs first input on mount 
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const isOtpComplete = otp.every((digit) => digit !== "");
  const isVerifing =verifyOTPMutaion.isPending ;
  const isResend = resendOTPMutation.isPending;

  //Format countdown time as MM:SS
  const formatCountDown = () => {
    const minutes = Math.floor(countDown / 60);
    const seconds = countDown % 60;
    return `${minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-white`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={tw`flex-1`}
      >
        <View style={tw`flex-row items-center px-6 mt-8 mb-4`}>
          <TouchableOpacity 
          onPress={handelGoBack}
          style = {tw`mr-4 p-2 rounded-full bg-gray-200`}
          disabled = {isVerifing}
          >
            <Ionicons name="arrow-back" size={24} color="black" />
          </TouchableOpacity>
          <Text style={[tw`text-3xl text-gray-900 mb-2`, {fontFamily: "Poppins-Bold"}]}>
            Verify OTP
          </Text>

        </View>
        <View style={tw`flex-1 px-6`}>
           <View style={tw`items-center mb-8`} >
            <View  style={tw`w-20 h-20 bg-blue-100 rounded-full items-center justify-center px-6`}>
              <Ionicons name="shield-checkmark" size={40} color={"#2563EB"} />
            </View>

            <Text style={[tw`text-2xl text-gray-900 mt-4 mb-2 text-center`, {fontFamily: "Poppins-Bold"}]}>
              Hi {name || "sabreen"} ! Verify your Account
            </Text>
            <Text style={[tw`text-gray-500 text-center mb-6`, {fontFamily: "Poppins-Regular"}]}>  
              Please enter the 4 digit code sent to {email || "support@gmail.com"}
            </Text>

           </View>
             {/* OTP input fields */}
          <View style={tw`flex-row justify-center gap-4`}>
            {otp.map((digit, index) => (
              <View key={index} style={tw`w-16 h-16`}>
                <TextInput
                  ref={(ref) => (inputRefs.current[index] = ref)}
                  style={tw`text-center text-2xl w-14 h-16 border-b-2 border-gray-300`}
                  keyboardType="number-pad"
                  maxLength={1}
                  onChangeText={(text) => handelOtpChange(text, index)}
                  value={digit}
                  onKeyPress={({nativeEvent}) =>
                   handelKeyPress(nativeEvent.key, index)
                  }
                  editable = {!isVerifing}
                />
              </View>
            ))}
          </View>



        {/* virify button */}
        <TouchableOpacity  style={tw`mt-8 rounded-xl py-4 bg-gray-900 ${!isOtpComplete && !isVerifing  ? "bg-gray-200" : "bg-gray-900"}`}
        onPress={handleVerifyOtp}
        disabled={!isOtpComplete || isVerifing}
        >
          <Text
            style={[
              tw`text-white text-base text-center`,
              { fontFamily: "Poppins-Medium" },
            ]}
          >
            Verify OTP
          </Text>

        </TouchableOpacity>

        {/* Resend otp */}
        <View style={tw`mt-4 flex-row justify-center`}>
          <Text style={[tw`text-gray-500 text-sm`, {fontFamily: "Poppins-Regular"}]}>
            Didn't receive the code?
          </Text>
          <TouchableOpacity
          onPress={handleResendOtp}
          disabled={!canResend}
          style={tw`ml-1`}
          >
            <Text style={[tw`text-blue-500 text-sm`, {fontFamily: "Poppins-Regular"}]}>
              Resend
            </Text>
          </TouchableOpacity>
        </View>


        </View>


        
      </KeyboardAvoidingView>
      
    </SafeAreaView>
  )
}