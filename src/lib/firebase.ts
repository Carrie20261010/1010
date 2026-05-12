// Firebase mocked out for pure local operation
export const db = {} as any;
export const auth = { currentUser: null } as any;
export const googleProvider = {} as any;

export async function signIn() {
  console.log("Mock Sign In executed");
  return { uid: 'local_user', displayName: '本地用户' };
}

export function handleFirestoreError(error: unknown, operationType: any, path: string | null) {
  console.error('Local Operation Error: ', error, operationType, path);
  throw error;
}
