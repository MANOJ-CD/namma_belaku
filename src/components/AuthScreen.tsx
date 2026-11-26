import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSignIn, useSignUp } from '@clerk/clerk-expo';
import { Colors } from '../theme/colors';
import { validatePassword } from '../utils/validation';
import { Flame, Lock, Mail, User, ShieldCheck, ArrowRight } from 'lucide-react-native';

interface AuthScreenProps {
  onBypassAsGuest?: (guestUser: {
    id: string;
    fullName: string;
    primaryEmailAddress: { emailAddress: string };
  }) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onBypassAsGuest }) => {
  const { signIn, setActive: setActiveSignIn, isLoaded: isSignInLoaded } = useSignIn();
  const { signUp, setActive: setActiveSignUp, isLoaded: isSignUpLoaded } = useSignUp();

  const [mode, setMode] = useState<'signin' | 'signup' | 'verify'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!isSignInLoaded) return;
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }

    const check = validatePassword(password);
    if (!check.isValid) {
      Alert.alert('Invalid Password', check.error);
      return;
    }

    setLoading(true);
    try {
      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (result.status === 'complete') {
        await setActiveSignIn({ session: result.createdSessionId });
      } else {
        console.log('Clerk sign in status:', result.status);
        Alert.alert('Status', `Clerk status: ${result.status}`);
      }
    } catch (err: any) {
      console.warn('Sign In error:', err);
      const msg = err.errors?.[0]?.message || 'Invalid email or password.';
      Alert.alert('Sign In Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!isSignUpLoaded) return;
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter email and password.');
      return;
    }

    const check = validatePassword(password);
    if (!check.isValid) {
      Alert.alert('Password Requirements', check.error);
      return;
    }

    setLoading(true);
    try {
      await signUp.create({
        emailAddress: email.trim(),
        password,
        firstName: name.trim() || undefined,
      });

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setMode('verify');
      Alert.alert(
        'Verification Code Sent',
        'Please check your email for the Clerk verification code.'
      );
    } catch (err: any) {
      console.warn('Sign Up error:', err);
      const msg = err.errors?.[0]?.message || 'Sign up failed. Please retry.';
      Alert.alert('Sign Up Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!isSignUpLoaded) return;
    if (!verificationCode) {
      Alert.alert('Missing Code', 'Please enter the verification code.');
      return;
    }

    setLoading(true);
    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (completeSignUp.status === 'complete') {
        await setActiveSignUp({ session: completeSignUp.createdSessionId });
      } else {
        Alert.alert('Verification incomplete', `Status: ${completeSignUp.status}`);
      }
    } catch (err: any) {
      console.warn('Verify error:', err);
      const msg = err.errors?.[0]?.message || 'Invalid code.';
      Alert.alert('Verification Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestDemo = () => {
    if (onBypassAsGuest) {
      onBypassAsGuest({
        id: 'clerk_citizen_guest_112',
        fullName: 'Citizen Suresh Kumar',
        primaryEmailAddress: { emailAddress: 'citizen.ward112@nammabelaku.gov.in' },
      });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets={true}
          showsVerticalScrollIndicator={false}
        >
        {/* Brand Banner */}
        <View style={styles.brandHero}>
          <View style={styles.logoCircle}>
            <Flame size={36} color="#FFF" />
          </View>
          <Text style={styles.titleKannada}>ನಮ್ಮ ಬೆಳಕು</Text>
          <Text style={styles.titleEnglish}>Namma Belaku</Text>
          <Text style={styles.tagline}>
            Lighting up Bangalore neighborhoods, together.
          </Text>
          <View style={styles.govTag}>
            <Text style={styles.govTagText}>BESCOM • BBMP OFFICIAL CIVIC PORTAL</Text>
          </View>
        </View>

        {/* Card */}
        <View style={styles.authCard}>
          {/* Mode Switcher */}
          {mode !== 'verify' && (
            <View style={styles.tabRow}>
              <TouchableOpacity
                style={[styles.tab, mode === 'signin' && styles.tabActive]}
                onPress={() => setMode('signin')}
              >
                <Text style={[styles.tabText, mode === 'signin' && styles.tabTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.tab, mode === 'signup' && styles.tabActive]}
                onPress={() => setMode('signup')}
              >
                <Text style={[styles.tabText, mode === 'signup' && styles.tabTextActive]}>
                  Register
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {mode === 'verify' ? (
            <View style={styles.form}>
              <Text style={styles.verifyTitle}>Verify Your Email</Text>
              <Text style={styles.verifySub}>
                Enter the code sent to <Text style={{ fontWeight: '700' }}>{email}</Text>
              </Text>

              <TextInput
                style={[styles.input, styles.codeInput]}
                placeholder="6-digit code"
                value={verificationCode}
                onChangeText={setVerificationCode}
                keyboardType="number-pad"
                autoFocus
              />

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleVerify}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.primaryBtnText}>Confirm Code & Sign In</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.switchModeBtn}
                onPress={() => setMode('signup')}
              >
                <Text style={styles.switchModeText}>&larr; Back to Registration</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.form}>
              {mode === 'signup' && (
                <View style={styles.inputWrap}>
                  <User size={18} color={Colors.slate400} style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputWithIcon}
                    placeholder="Full Name (e.g. Ramesh Gowda)"
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor={Colors.slate400}
                  />
                </View>
              )}

              <View style={styles.inputWrap}>
                <Mail size={18} color={Colors.slate400} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Citizen Email (e.g. citizen@gmail.com)"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor={Colors.slate400}
                />
              </View>

              <View style={styles.inputWrap}>
                <Lock size={18} color={Colors.slate400} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholderTextColor={Colors.slate400}
                />
              </View>

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={mode === 'signin' ? handleSignIn : handleSignUp}
                disabled={loading}
                activeOpacity={0.85}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <View style={styles.btnRow}>
                    <Text style={styles.primaryBtnText}>
                      {mode === 'signin' ? 'Sign In with Clerk' : 'Create Citizen Account'}
                    </Text>
                    <ArrowRight size={18} color={Colors.white} />
                  </View>
                )}
              </TouchableOpacity>

              {/* Demo Mode for Quick App Exploration */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>QUICK ACCESS</Text>
                <View style={styles.dividerLine} />
              </View>

              <TouchableOpacity
                style={styles.demoBtn}
                onPress={handleGuestDemo}
                activeOpacity={0.8}
              >
                <ShieldCheck size={18} color={Colors.emerald700} />
                <Text style={styles.demoBtnText}>Explore as Citizen (Demo Mode)</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.slate50,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.slate50,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 36,
    paddingBottom: 160,
    flexGrow: 1,
  },
  brandHero: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.amber500,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.amber500,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 12,
  },
  titleKannada: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.slate900,
    letterSpacing: -0.5,
  },
  titleEnglish: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.amber600,
    letterSpacing: 1,
    marginTop: 2,
  },
  tagline: {
    fontSize: 13,
    color: Colors.slate600,
    marginTop: 6,
    textAlign: 'center',
  },
  govTag: {
    backgroundColor: Colors.blue50,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.blue200,
    marginTop: 10,
  },
  govTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.blue700,
    letterSpacing: 0.5,
  },
  authCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.slate200,
    shadowColor: Colors.slate900,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: Colors.slate100,
    borderRadius: 12,
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: Colors.white,
    shadowColor: Colors.slate900,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.slate500,
  },
  tabTextActive: {
    color: Colors.slate900,
    fontWeight: '800',
  },
  form: {
    gap: 14,
  },
  inputWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  inputWithIcon: {
    backgroundColor: Colors.slate50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.slate200,
    paddingLeft: 44,
    paddingRight: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.slate900,
  },
  input: {
    backgroundColor: Colors.slate50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.slate200,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: Colors.slate900,
  },
  codeInput: {
    textAlign: 'center',
    letterSpacing: 4,
    fontSize: 20,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: Colors.amber600,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    shadowColor: Colors.amber600,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: Colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  verifyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.slate900,
    textAlign: 'center',
  },
  verifySub: {
    fontSize: 13,
    color: Colors.slate500,
    textAlign: 'center',
    marginBottom: 8,
  },
  switchModeBtn: {
    paddingVertical: 8,
    alignItems: 'center',
  },
  switchModeText: {
    fontSize: 13,
    color: Colors.blue600,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.slate200,
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.slate400,
    letterSpacing: 0.5,
  },
  demoBtn: {
    backgroundColor: Colors.emerald50,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.emerald200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  demoBtnText: {
    color: Colors.emerald700,
    fontWeight: '700',
    fontSize: 13,
  },
});
