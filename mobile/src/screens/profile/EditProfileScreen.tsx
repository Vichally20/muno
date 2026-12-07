import React, { useState } from 'react';
import { useAccent } from '../../context/useAccent';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Avatar, Field, GradientButton, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { ALL_GENRES } from '../../data/user';
import { initialsOf, useAccount } from '../../context/AccountContext';
import { isEmail } from '../../lib/validate';
import { colors, gradients } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Errors = Partial<Record<'name' | 'handle' | 'email', string>>;

const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

export default function EditProfileScreen({ navigation }: RootProps<'EditProfile'>) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useAccount();
  const [name, setName] = useState(profile.name);
  const [handle, setHandle] = useState(profile.handle);
  const [bio, setBio] = useState(profile.bio);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(profile.city);
  const [photoUri, setPhotoUri] = useState(profile.photoUri);
  const [genres, setGenres] = useState<Set<string>>(() => new Set(profile.genres));
  const [errors, setErrors] = useState<Errors>({});

  const toggle = (g: string) =>
    setGenres((prev) => {
      const next = new Set(prev);
      if (next.has(g)) next.delete(g);
      else next.add(g);
      return next;
    });

  const pick = async (source: 'library' | 'camera') => {
    const perm =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        source === 'camera' ? 'Camera access is off' : 'Photo access is off',
        'Turn it on for Muno in your phone’s Settings to change your photo.',
      );
      return;
    }
    const result =
      source === 'camera' ? await ImagePicker.launchCameraAsync(PICKER_OPTIONS) : await ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled && result.assets[0]) setPhotoUri(result.assets[0].uri);
  };

  const changePhoto = () => {
    // Web has no camera picker and Alert buttons don't run there: go straight to the file picker.
    if (Platform.OS === 'web') {
      pick('library');
      return;
    }
    Alert.alert('Profile photo', undefined, [
      { text: 'Take photo', onPress: () => pick('camera') },
      { text: 'Choose from library', onPress: () => pick('library') },
      ...(photoUri ? [{ text: 'Remove photo', style: 'destructive' as const, onPress: () => setPhotoUri(null) }] : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  };

  const save = () => {
    const cleanHandle = handle.trim().replace(/^@/, '');
    const e: Errors = {};
    if (!name.trim()) e.name = 'Enter your name.';
    if (!/^[a-z0-9_.]{3,24}$/i.test(cleanHandle)) e.handle = '3–24 letters, numbers, dots or underscores.';
    if (!isEmail(email)) e.email = 'That email doesn’t look right.';
    setErrors(e);
    if (Object.keys(e).length) return;
    updateProfile({
      name: name.trim(),
      handle: cleanHandle,
      bio: bio.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      city: city.trim(),
      genres: ALL_GENRES.filter((g) => genres.has(g)),
      photoUri,
    });
    navigation.goBack();
  };

  const clear = (k: keyof Errors) => errors[k] && setErrors((p) => ({ ...p, [k]: undefined }));

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 20 }}>
        <ScreenHeader title="Edit profile" onBack={() => navigation.goBack()} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 120, gap: 22 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={changePhoto} style={{ alignItems: 'center', gap: 12 }} accessibilityRole="button" accessibilityLabel="Change photo">
          <View>
            <Avatar initials={initialsOf(name)} uri={photoUri} size={108} />
            <View style={styles.camera}>
              <LinearGradient colors={accent.primary} style={StyleSheet.absoluteFill} />
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </View>
          <T weight="semibold" size={14} color={colors.lilac}>
            Change photo
          </T>
        </Pressable>

        <SectionLabel>About you</SectionLabel>
        <View style={{ gap: 14 }}>
          <Field
            label="Full name"
            value={name}
            onChangeText={(t) => {
              setName(t);
              clear('name');
            }}
            autoComplete="name"
            error={errors.name}
          />
          <Field
            label="Username"
            value={handle ? `@${handle.replace(/^@/, '')}` : ''}
            onChangeText={(t) => {
              setHandle(t.replace(/^@/, ''));
              clear('handle');
            }}
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.handle}
          />
          <Field label="Bio" value={bio} onChangeText={setBio} multiline maxLength={140} hint={`${bio.length}/140`} />
        </View>

        <SectionLabel>Contact</SectionLabel>
        <View style={{ gap: 14 }}>
          <Field
            label="Email"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              clear('email');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
          />
          <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
          <Field label="Home city" value={city} onChangeText={setCity} />
        </View>

        <SectionLabel>What you’re into</SectionLabel>
        <View style={styles.genres}>
          {ALL_GENRES.map((g) => {
            const on = genres.has(g);
            return (
              <Pressable key={g} onPress={() => toggle(g)} accessibilityRole="checkbox" aria-checked={on}>
                {on ? (
                  <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.genre}>
                    <Ionicons name="checkmark" size={14} color="#fff" />
                    <T weight="bold" size={14}>
                      {g}
                    </T>
                  </LinearGradient>
                ) : (
                  <View style={[styles.genre, styles.genreOff]}>
                    <T weight="semibold" size={14} color="rgba(255,255,255,0.78)">
                      {g}
                    </T>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GradientButton label="Save changes" iconLeft="checkmark-circle" onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  camera: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genres: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  genre: { height: 38, paddingHorizontal: 14, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 6 },
  genreOff: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: colors.surface },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: 'rgba(7,7,13,0.92)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
