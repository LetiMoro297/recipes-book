import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const branch = 'backup';
const bot = {
	name: 'github-actions[bot]',
	email: '41898282+github-actions[bot]@users.noreply.github.com'
};

/**
 * Commits what `write` puts in `out` on the `backup` branch of the remote `origin` of `repository`, which then holds
 * exactly those files. `previous` holds the files of the branch now. No commit when nothing changed; returns whether
 * it pushed one. Never forced: a branch that moved meanwhile makes the push fail.
 */
export async function publish(
	repository: string,
	write: (out: string, previous: string) => Promise<void>
) {
	const tmp = mkdtempSync(join(tmpdir(), 'backup-'));
	const worktree = resolve(tmp, 'branch');
	const out = resolve(tmp, 'out');
	const git = (dir: string, ...args: string[]) =>
		execFileSync('git', ['-C', dir, '-c', 'core.autocrlf=false', ...args], {
			encoding: 'utf8',
			env: {
				...process.env,
				GIT_AUTHOR_NAME: bot.name,
				GIT_AUTHOR_EMAIL: bot.email,
				GIT_COMMITTER_NAME: bot.name,
				GIT_COMMITTER_EMAIL: bot.email
			},
			stdio: ['ignore', 'pipe', 'pipe']
		}).trim();
	try {
		// A worktree of the checkout, so that its credentials apply. Empty until the branch is checked out.
		git(repository, 'worktree', 'add', '--detach', '--no-checkout', worktree);
		let parent: string | undefined;
		if (git(repository, 'ls-remote', 'origin', `refs/heads/${branch}`)) {
			git(worktree, 'fetch', 'origin', `refs/heads/${branch}`);
			parent = git(worktree, 'rev-parse', 'FETCH_HEAD');
			git(worktree, 'reset', '--hard', parent);
		}
		await write(out, worktree);
		for (const name of readdirSync(worktree))
			if (name !== '.git') rmSync(join(worktree, name), { recursive: true });
		cpSync(out, worktree, { recursive: true });
		git(worktree, 'add', '--all', '--force');
		const tree = git(worktree, 'write-tree');
		if (parent && tree === git(worktree, 'rev-parse', `${parent}^{tree}`)) return false;
		const commit = git(
			worktree,
			'commit-tree',
			tree,
			...(parent ? ['-p', parent] : []),
			'-m',
			'chore(backup): update the content backup'
		);
		git(worktree, 'push', 'origin', `${commit}:refs/heads/${branch}`);
		return true;
	} finally {
		rmSync(tmp, { recursive: true, force: true });
		git(repository, 'worktree', 'prune');
	}
}
