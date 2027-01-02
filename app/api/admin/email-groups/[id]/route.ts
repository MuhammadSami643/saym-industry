import { NextResponse } from 'next/server';
import { requireAdminAuth } from '@/app/lib/adminAuth';
import {
  EMAIL_GROUPS_TABLE_SQL,
  deleteEmailGroup,
  isMissingEmailGroupsTableError,
  updateEmailGroup,
} from '@/app/lib/emailGroupsStore';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateEmailGroup(id, {
      name: body.name,
      description: body.description,
      members: body.members,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Group not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, group: updated, message: `Group "${updated.name}" updated.` });
  } catch (err: any) {
    if (isMissingEmailGroupsTableError(err)) {
      return NextResponse.json(
        { error: 'Email groups table is not created yet in Supabase.', missingTable: true, sql: EMAIL_GROUPS_TABLE_SQL },
        { status: 503 }
      );
    }
    console.error('API /api/admin/email-groups/[id] PATCH error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update group.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authErr = await requireAdminAuth();
    if (authErr) return authErr;

    const { id } = await context.params;
    await deleteEmailGroup(id);
    return NextResponse.json({ success: true, message: 'Email group deleted.' });
  } catch (err: any) {
    if (isMissingEmailGroupsTableError(err)) {
      return NextResponse.json(
        { error: 'Email groups table is not created yet in Supabase.', missingTable: true, sql: EMAIL_GROUPS_TABLE_SQL },
        { status: 503 }
      );
    }
    console.error('API /api/admin/email-groups/[id] DELETE error:', err);
    return NextResponse.json({ error: err.message || 'Failed to delete group.' }, { status: 500 });
  }
}
