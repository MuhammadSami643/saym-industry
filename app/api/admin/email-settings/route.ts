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
    const patch: Record<string, any> = {};
    if (typeof body.autoReplyEnabled === 'boolean') {
      patch.autoReplyEnabled = body.autoReplyEnabled;
    }
    if (
      body.defaultSenderAccount === 'sales' ||
      body.defaultSenderAccount === 'info' ||
      body.defaultSenderAccount === 'noreply'
    ) {
      patch.defaultSenderAccount = body.defaultSenderAccount;
    }
    if (typeof body.defaultReplyTo === 'string' && body.defaultReplyTo.trim()) {
      patch.defaultReplyTo = body.defaultReplyTo.trim();
    }

    const settings = await updateEmailSettings(patch);

    return NextResponse.json({
      success: true,
      settings,
      message: 'Email settings saved.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update email settings.' },
      { status: 500 }
    );
  }
}
