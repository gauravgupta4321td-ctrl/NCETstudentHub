import { ModalDialog } from './ui/Common';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onGoogleSignIn: () => void;
  onEnterDemo: () => void;
  busy: boolean;
  error: string | null;
}

export function AuthModal({
  open,
  onClose,
  onGoogleSignIn,
  onEnterDemo,
  busy,
  error,
}: AuthModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Sign in to NCET Student Hub"
      subtitle="Connect your Google account or explore with clearly labeled demo records."
      maxWidth="md"
    >
      <div className="space-y-4">
        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={onGoogleSignIn}
          disabled={busy}
          className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          {busy ? 'Opening Google Sign-In...' : 'Continue with Google'}
        </button>

        <div className="relative py-2 flex items-center">
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          <span className="px-3 text-xs text-slate-400">or</span>
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
        </div>

        <button
          type="button"
          onClick={onEnterDemo}
          className="w-full py-2.5 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          Explore Demo Workspace
        </button>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
          Google Sign-In authenticates your verified account for saving profile details and community submissions. NCET Student Hub is an independent student community and is not officially affiliated with NCET.
        </p>
      </div>
    </ModalDialog>
  );
}
