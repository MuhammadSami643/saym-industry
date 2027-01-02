import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  EMAIL_GROUPS_TABLE_SQL,
  createEmailGroup,
  getAllEmailGroups,
  isMissingEmailGroupsTableError,
} from '@/app/lib/emailGroupsStore';

export async function GET() {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const groups = await getAllEmailGroups();
    return NextResponse.json({ success: true, count: groups.length, groups });
  } catch (err: any) {
    if (isMissingEmailGroupsTableError(err)) {
      return NextResponse.json(
        {
          error: 'Email groups table is not created yet in Supabase.',
          missingTable: true,
          sql: EMAIL_GROUPS_TABLE_SQL,
        },
        { status: 503 }
      );
    }
    console.error('API /api/admin/email-groups GET error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const body = await request.json();
    const { name, description, members } = body;

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Group name is required.' }, { status: 400 });
    }

    const group = await createEmailGroup({
      name,
      description,
      members: Array.isArray(members) ? members : [],
    });

    return NextResponse.json({ success: true, group, message: `Group "${group.name}" created.` }, { status: 201 });
  } catch (err: any) {
    if (isMissingEmailGroupsTableError(err)) {
      return NextResponse.json(
        {
          error: 'Email groups table is not created yet in Supabase.',
          missingTable: true,
          sql: EMAIL_GROUPS_TABLE_SQL,
        },
        { status: 503 }
      );
    }
    console.error('API /api/admin/email-groups POST error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create group.' }, { status: 500 });
  }
}
