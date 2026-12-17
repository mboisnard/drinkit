import { useSubmission } from '@drinkit/api-client-starter/use-submission';
import type { Submission } from '@drinkit/api-client-starter/use-submission';
import { useCurrentUser } from '@drinkit/security-starter/use-current-user';
import { deleteConnectedUser } from '#api';

export interface AccountDeletion extends Omit<Submission, 'submit'> {
  deleteAccount: () => Promise<void>;
}

/** The deletion of the account, which the backend signs out on every device, then the sign-out of this browser. */
export function useAccountDeletion(): AccountDeletion {
  const { signOut } = useCurrentUser();
  const { pending, problem, submit } = useSubmission();

  return {
    pending,
    problem,
    deleteAccount: () => submit(async (api) => {
      await deleteConnectedUser(api);
      await signOut();
    }),
  };
}
