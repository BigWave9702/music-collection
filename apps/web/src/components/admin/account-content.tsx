'use client';

import { useContext } from 'react';
import { AccountSessions } from '../account-sessions';
import { AccountProfileUpdateContext } from './dashboard';
import { ChangePassword } from './change-password';
import { OverviewSectionPage } from './overview-section';
import { PersonalCollections, Profile } from './profile';
import type { OverviewSection } from './overview-sections';

export function AccountContent({
  section,
  user,
}: {
  section: OverviewSection;
  user: { displayName: string; email: string };
}) {
  const updateProfile = useContext(AccountProfileUpdateContext);
  if (section === 'profile')
    return <Profile user={user} onAccountChange={(profile) => updateProfile?.(profile)} />;
  if (section === 'security') return <ChangePassword />;
  if (section === 'sessions') return <AccountSessions embedded />;
  if (section === 'personal-collections') return <PersonalCollections />;
  return <OverviewSectionPage section={section} basePath="/admin" />;
}
