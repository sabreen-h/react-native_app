import { StyleSheet, Text, View, Image, Dimensions, ViewStyle, TouchableOpacity } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react'
import { router } from 'expo-router';

export default function OnboardingScreen() {
    const handelOnStart = () => {
        // navigate to the next screen
        router.replace('/login');
    }
  return (
    <View style={styles.container}> 
      <Image source={require('../../assets/onboarding/onboarding.png')} style={styles.backgroundImage} />

      {/* overlay gradient for better text visibility */}
      <LinearGradient
        colors={['transparent' , 'rgba(0, 0, 0, 0.7)']}
        style={styles.overlay}
      />

      <View style={styles.contentContainer}>
        <Text style={styles.title}>Welcome to Eshop</Text>
        <Text style={styles.subtitle}>Your one-stop shop for all your needs</Text>
        <TouchableOpacity style={styles.button} onPress={handelOnStart}>
         <LinearGradient
            colors={['#ecbfe9ff', '#0056b3']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

    </View>
  )
}

const {width , height} = Dimensions.get('window');

const styles = StyleSheet.create({


    container: {
        flex: 1,
        width: '100%',
        height: '100%',
      },
      backgroundImage: {
        flex: 1,
        resizeMode: 'cover',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      },
      overlay: {
        flex: 1,
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        width: '100%',
        height: height * 0.6,
        zIndex: 0,
      },
      contentContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 60,
        paddingHorizontal: 20,
      } as ViewStyle, 
      title: {
        fontSize: 23,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 10,
      },
      subtitle: {
        fontSize: 16,
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: 30,
      },
      button: {
        width: '100%',
        borderRadius: 10,
        overflow: 'hidden',
        marginTop: 20,
      },
      buttonGradient: {
        paddingVertical: 15,
        borderRadius: 10,
      } as ViewStyle,
      buttonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFFFFF',
        textAlign: 'center',
      },
      
})