import { NextResponse } from 'next/server';
import { findAllowedUserByEmail, setSessionCookie } from '../../../../lib/auth';

export async function POST(request) {
  try {
    const { email } = await request.json();
    const user = await findAllowedUserByEmail(email);

    if (!user) {
      return NextResponse.json({ error: 'Use um e-mail corporativo válido.' }, { status: 401 });
    }

    return setSessionCookie(NextResponse.json({ user }), user);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
