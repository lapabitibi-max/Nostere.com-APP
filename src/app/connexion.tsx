import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/logo';
import { AppText, Button, IconButton } from '@/components/ui';
import { SITE_URL } from '@/constants/config';
import { Colors, Fonts, InputReset, Spacing } from '@/constants/theme';
import { useCustomer } from '@/providers/customer-provider';
import { useToast } from '@/providers/toast-provider';

type Mode = 'connexion' | 'inscription' | 'oubli';

function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={{ gap: Spacing.xs }}>
      <AppText variant="label">{label}</AppText>
      <TextInput placeholderTextColor={Colors.muted} style={styles.input} {...props} />
    </View>
  );
}

export default function LoginScreen() {
  const params = useLocalSearchParams<{ mode?: Mode }>();
  const [mode, setMode] = useState<Mode>(params.mode ?? 'connexion');
  const { enabled, login, register, recover } = useCustomer();
  const toast = useToast();
  const insets = useSafeAreaInsets();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [marketing, setMarketing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!email.trim()) return setError('Entre ton adresse courriel.');
    if (mode !== 'oubli' && password.length < 5) return setError('Le mot de passe doit contenir au moins 5 caractères.');
    setLoading(true);
    try {
      if (mode === 'connexion') {
        await login(email, password);
        toast.show('Connexion réussie');
        router.back();
      } else if (mode === 'inscription') {
        await register({ firstName, lastName, email, password, acceptsMarketing: marketing });
        toast.show('Compte créé. Bienvenue chez NOSTERE !');
        router.back();
      } else {
        await recover(email);
        toast.show('Si un compte existe, tu recevras un courriel pour réinitialiser ton mot de passe.');
        setMode('connexion');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  const title = mode === 'connexion' ? 'Connexion' : mode === 'inscription' ? 'Créer un compte' : 'Mot de passe oublié';

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.top, { paddingTop: Platform.OS === 'ios' ? Spacing.sm : insets.top }]}>
        <Logo size={18} />
        <IconButton name="close" label="Fermer" onPress={() => router.back()} size={26} />
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <AppText variant="h1">{title}</AppText>

        {!enabled ? (
          <View style={{ gap: Spacing.lg }}>
            <AppText variant="body" color={Colors.muted}>
              La connexion se fait sur le site sécurisé de NOSTERE.
            </AppText>
            <Button
              title="Se connecter sur nostere.com"
              icon="log-in-outline"
              onPress={() => WebBrowser.openBrowserAsync(`${SITE_URL}/account`, { controlsColor: Colors.ink })}
            />
          </View>
        ) : (
          <View style={{ gap: Spacing.lg }}>
            {mode === 'oubli' ? (
              <AppText variant="small">Nous t’enverrons un courriel pour réinitialiser ton mot de passe.</AppText>
            ) : null}
            {mode === 'inscription' ? (
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Field label="Prénom" value={firstName} onChangeText={setFirstName} autoComplete="given-name" textContentType="givenName" />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="Nom" value={lastName} onChangeText={setLastName} autoComplete="family-name" textContentType="familyName" />
                </View>
              </View>
            ) : null}
            <Field
              label="Courriel"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
            />
            {mode !== 'oubli' ? (
              <Field
                label="Mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete={mode === 'inscription' ? 'new-password' : 'current-password'}
                textContentType={mode === 'inscription' ? 'newPassword' : 'password'}
                onSubmitEditing={submit}
              />
            ) : null}
            {mode === 'inscription' ? (
              <Pressable
                onPress={() => setMarketing((v) => !v)}
                style={styles.checkbox}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: marketing }}>
                <Ionicons name={marketing ? 'checkbox' : 'square-outline'} size={22} color={Colors.ink} />
                <AppText variant="small" style={{ flex: 1 }}>
                  Recevoir les nouveautés et offres NOSTERE par courriel
                </AppText>
              </Pressable>
            ) : null}

            {error ? (
              <View style={styles.error} accessibilityLiveRegion="assertive">
                <Ionicons name="alert-circle-outline" size={18} color={Colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Button
              title={mode === 'connexion' ? 'Se connecter' : mode === 'inscription' ? 'Créer mon compte' : 'Envoyer'}
              loading={loading}
              onPress={submit}
            />

            <View style={styles.switches}>
              {mode === 'connexion' ? (
                <>
                  <Link label="Mot de passe oublié ?" onPress={() => setMode('oubli')} />
                  <Link label="Créer un compte" onPress={() => setMode('inscription')} />
                </>
              ) : (
                <Link label="J’ai déjà un compte" onPress={() => setMode('connexion')} />
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button">
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.line,
    paddingBottom: Spacing.sm,
  },
  content: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    gap: Spacing.xl,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  input: {
    ...InputReset,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  error: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  errorText: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.error,
  },
  switches: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  link: {
    fontFamily: Fonts.body,
    fontSize: 14,
    color: Colors.ink,
    textDecorationLine: 'underline',
  },
});
