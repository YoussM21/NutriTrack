import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { authService } from '../services/authService';

interface LoginProps {
  onLogin: (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => void;
  onNavigateToSignup: () => void;
  onBack?: () => void;
}

export function Login({ onLogin, onNavigateToSignup, onBack }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    // Basic validation
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Use Supabase authentication
      const result = await authService.signIn(email, password);
      
      if (result.success && result.user) {
        onLogin(email, password, result.user.name, result.user.plan);
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {onBack && (
            <TouchableOpacity 
              onPress={onBack}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={16} color="#717182" />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}

          <Card style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Ionicons name="log-in" size={32} color="#030213" />
              </View>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>
                Sign in to continue to NutriTrack
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Label>Email</Label>
                <View style={styles.inputWrapper}>
                  <Ionicons 
                    name="mail-outline" 
                    size={20} 
                    color="#717182" 
                    style={styles.inputIcon}
                  />
                  <Input
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={(text) => {
                      setEmail(text);
                      setError('');
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.inputWithIcon}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Label>Password</Label>
                <View style={styles.inputWrapper}>
                  <Ionicons 
                    name="lock-closed-outline" 
                    size={20} 
                    color="#717182" 
                    style={styles.inputIcon}
                  />
                  <Input
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={(text) => {
                      setPassword(text);
                      setError('');
                    }}
                    secureTextEntry
                    style={styles.inputWithIcon}
                  />
                </View>
              </View>

              {error && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle-outline" size={16} color="#d4183d" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              )}

              <View style={styles.options}>
                <TouchableOpacity 
                  style={styles.checkboxRow}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                    {rememberMe && <Ionicons name="checkmark" size={12} color="#ffffff" />}
                  </View>
                  <Text style={styles.checkboxLabel}>Remember me</Text>
                </TouchableOpacity>
                <TouchableOpacity>
                  <Text style={styles.forgotPassword}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              <Button 
                onPress={handleSubmit}
                disabled={loading}
                loading={loading}
                style={styles.submitButton}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </Button>
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Don't have an account?{' '}
              </Text>
              <TouchableOpacity onPress={onNavigateToSignup}>
                <Text style={styles.footerLink}>Sign up</Text>
              </TouchableOpacity>
            </View>
          </Card>

          <Text style={styles.terms}>
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Text>
          
          <View style={styles.testCredentials}>
            <Text style={styles.testCredentialsTitle}>Test Credentials:</Text>
            <Text style={styles.testCredentialsText}>test@nutritrack.com / password123</Text>
            <Text style={styles.testCredentialsText}>demo@nutritrack.com / demo123</Text>
            <Text style={styles.testCredentialsText}>admin@nutritrack.com / admin123</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  content: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  backButtonText: {
    fontSize: 14,
    color: '#717182',
  },
  card: {
    padding: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(3, 2, 19, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '500',
    marginBottom: 8,
    color: '#030213',
  },
  subtitle: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  form: {
    // gap: 16, // React Native doesn't support gap
  },
  inputGroup: {
    marginBottom: 16,
    // gap: 8,
  },
  inputWrapper: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },
  inputWithIcon: {
    paddingLeft: 44,
  },
  options: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#030213',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#030213',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#717182',
  },
  forgotPassword: {
    fontSize: 14,
    color: '#030213',
  },
  submitButton: {
    width: '100%',
    marginTop: 8,
  },
  footer: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#717182',
  },
  footerLink: {
    fontSize: 14,
    color: '#030213',
    fontWeight: '500',
  },
  terms: {
    textAlign: 'center',
    fontSize: 12,
    color: '#717182',
    marginTop: 24,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#d4183d',
    flex: 1,
  },
  testCredentials: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  testCredentialsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#030213',
    marginBottom: 8,
  },
  testCredentialsText: {
    fontSize: 12,
    color: '#717182',
    marginBottom: 4,
  },
});
