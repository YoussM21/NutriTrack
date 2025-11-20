import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { cn } from '../components/ui/utils';
import { authService } from '../services/authService';

interface SignupProps {
  onSignup: (email: string, password: string, name: string, plan: 'free' | 'pro' | 'premium') => void;
  onNavigateToLogin: () => void;
  onBack?: () => void;
}

type PlanType = 'free' | 'pro' | 'premium';

interface Plan {
  id: PlanType;
  name: string;
  price: string;
  period: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
  popular?: boolean;
  features: string[];
}

export function Signup({ onSignup, onNavigateToLogin, onBack }: SignupProps) {
  const [step, setStep] = useState<'account' | 'subscription'>('account');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('free');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAccountSubmit = () => {
    // Basic validation
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setError('');
    setStep('subscription');
  };

  const handleSubscriptionSubmit = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Use Supabase authentication
      const result = await authService.signUp(email, password, name, selectedPlan);
      
      if (result.success) {
        onSignup(email, password, name, selectedPlan);
      } else {
        setError(result.message || 'Signup failed');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during signup');
    } finally {
      setLoading(false);
    }
  };

  const plans: Plan[] = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      iconName: 'person-outline',
      color: '#717182',
      bgColor: '#ececf0',
      features: [
        'Log up to 3 meals per day',
        'Basic nutrition tracking',
        'Photo capture',
        'Daily summary',
      ],
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$9.99',
      period: 'per month',
      iconName: 'flash-outline',
      color: '#030213',
      bgColor: 'rgba(3, 2, 19, 0.1)',
      popular: true,
      features: [
        'Unlimited meal logging',
        'Barcode scanning',
        'Detailed nutrition reports',
        'Weekly & monthly insights',
        'Export data',
        'Priority support',
      ],
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$19.99',
      period: 'per month',
      iconName: 'diamond-outline',
      color: '#d97706',
      bgColor: 'rgba(217, 119, 6, 0.1)',
      features: [
        'Everything in Pro',
        'AI meal planning',
        'Custom macro goals',
        'Integration with fitness devices',
        'Personalized recommendations',
        'Nutrition coaching',
        'Advanced analytics',
      ],
    },
  ];

  if (step === 'account') {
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
                  <Ionicons name="person-add-outline" size={32} color="#030213" />
                </View>
                <Text style={styles.title}>Create your account</Text>
                <Text style={styles.subtitle}>
                  Start tracking your nutrition today
                </Text>
              </View>

              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Label>Full Name</Label>
                  <View style={styles.inputWrapper}>
                    <Ionicons 
                      name="person-outline" 
                      size={20} 
                      color="#717182" 
                      style={styles.inputIcon}
                    />
                    <Input
                      placeholder="John Doe"
                      value={name}
                      onChangeText={(text) => {
                        setName(text);
                        setError('');
                      }}
                      autoCapitalize="words"
                      style={styles.inputWithIcon}
                    />
                  </View>
                </View>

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
                      placeholder="Create a strong password"
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        setError('');
                      }}
                      secureTextEntry
                      style={styles.inputWithIcon}
                    />
                  </View>
                  <Text style={styles.passwordHint}>
                    Must be at least 8 characters
                  </Text>
                </View>

                {error && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={16} color="#d4183d" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <Button 
                  onPress={handleAccountSubmit}
                  style={styles.submitButton}
                >
                  Continue
                </Button>
              </View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>
                  Already have an account?{' '}
                </Text>
                <TouchableOpacity onPress={onNavigateToLogin}>
                  <Text style={styles.footerLink}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </Card>

            <Text style={styles.terms}>
              By creating an account, you agree to our Terms of Service and Privacy Policy
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.subscriptionScrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.subscriptionContent}>
          <TouchableOpacity 
            onPress={() => setStep('account')}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={16} color="#717182" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          <View style={styles.subscriptionHeader}>
            <Text style={styles.subscriptionTitle}>Choose your plan</Text>
            <Text style={styles.subscriptionSubtitle}>
              Select the plan that works best for you
            </Text>
          </View>

          <View style={styles.plansGrid}>
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              
              return (
                <TouchableOpacity
                  key={plan.id}
                  onPress={() => setSelectedPlan(plan.id)}
                  activeOpacity={0.7}
                  style={{ margin: 12, flex: 1, minWidth: 280, maxWidth: 360 }}
                >
                  <Card
                    style={cn(
                      styles.planCard,
                      isSelected && styles.planCardSelected,
                    )}
                  >
                    {plan.popular && (
                      <View style={styles.popularBadge}>
                        <Badge>Most Popular</Badge>
                      </View>
                    )}

                    <View style={styles.planHeader}>
                      <View style={[styles.planIconContainer, { backgroundColor: plan.bgColor }]}>
                        <Ionicons name={plan.iconName} size={24} color={plan.color} />
                      </View>
                      <Text style={styles.planName}>{plan.name}</Text>
                      <Text style={styles.planPrice}>{plan.price}</Text>
                      <Text style={styles.planPeriod}>{plan.period}</Text>
                    </View>

                    <View style={styles.planFeatures}>
                      {plan.features.map((feature, index) => (
                        <View key={index} style={styles.planFeature}>
                          <Ionicons name="checkmark" size={16} color="#030213" style={styles.checkIcon} />
                          <Text style={styles.planFeatureText}>{feature}</Text>
                        </View>
                      ))}
                    </View>

                    <Button
                      variant={isSelected ? 'default' : 'outline'}
                      onPress={() => setSelectedPlan(plan.id)}
                      style={styles.planButton}
                    >
                      {isSelected ? 'Selected' : 'Select Plan'}
                    </Button>
                  </Card>
                </TouchableOpacity>
              );
            })}
          </View>

          <Card style={styles.trialCard}>
            <View style={styles.trialContent}>
              <Ionicons name="star-outline" size={20} color="#030213" />
              <View style={styles.trialText}>
                <Text style={styles.trialTitle}>All plans include a 14-day free trial</Text>
                <Text style={styles.trialSubtitle}>
                  Cancel anytime, no questions asked
                </Text>
              </View>
            </View>
          </Card>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={16} color="#d4183d" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.submitContainer}>
            <Button
              size="lg"
              onPress={handleSubscriptionSubmit}
              disabled={loading}
              loading={loading}
              style={styles.finalSubmitButton}
            >
              {loading ? 'Creating account...' : `Start with ${plans.find(p => p.id === selectedPlan)?.name}`}
            </Button>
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
  subscriptionScrollContent: {
    padding: 16,
    paddingTop: 32,
  },
  content: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
  },
  subscriptionContent: {
    width: '100%',
    maxWidth: 1152,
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
  passwordHint: {
    fontSize: 12,
    color: '#717182',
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
  subscriptionHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  subscriptionTitle: {
    fontSize: 24,
    fontWeight: '500',
    marginBottom: 8,
    color: '#030213',
  },
  subscriptionSubtitle: {
    fontSize: 14,
    color: '#717182',
    textAlign: 'center',
  },
  plansGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 32,
    justifyContent: 'center',
    marginHorizontal: -12,
  },
  planCard: {
    padding: 24,
    position: 'relative',
  },
  planCardSelected: {
    borderWidth: 2,
    borderColor: '#030213',
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    left: '50%',
    transform: [{ translateX: -60 }],
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  planIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
    color: '#030213',
  },
  planPrice: {
    fontSize: 30,
    fontWeight: '500',
    color: '#030213',
    marginBottom: 4,
  },
  planPeriod: {
    fontSize: 14,
    color: '#717182',
  },
  planFeatures: {
    marginBottom: 24,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkIcon: {
    marginTop: 2,
  },
  planFeatureText: {
    fontSize: 14,
    color: '#030213',
    flex: 1,
  },
  planButton: {
    width: '100%',
  },
  trialCard: {
    padding: 24,
    backgroundColor: '#e9ebef',
    marginBottom: 24,
  },
  trialContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trialText: {
    flex: 1,
  },
  trialTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#030213',
    marginBottom: 4,
  },
  trialSubtitle: {
    fontSize: 12,
    color: '#717182',
  },
  submitContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  finalSubmitButton: {
    minWidth: 256,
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
});
