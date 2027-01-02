import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import { getEmailSettings, updateEmailSettings } from '@/app/lib/emailSettingsStore';

export async function GET() {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const settings = await getEmailSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to load email settings.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const settings = await updateEmailSettings({
      autoReplyEnabled: Boolean(body.autoReplyEnabled),
    });

    return NextResponse.json({
      success: true,
      settings,
      message: settings.autoReplyEnabled
        ? 'Auto-reply email is now ON.'
        : 'Auto-reply email is now OFF.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update email settings.' },
      { status: 500 }
    );
  }
}
