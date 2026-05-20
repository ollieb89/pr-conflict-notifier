const core = require('@actions/core');
const github = require('@actions/github');

async function run() {
  try {
    const token = core.getInput('github_token');
    const labelName = core.getInput('label_name');
    const commentBody = core.getInput('comment_body');
    const octokit = github.getOctokit(token);
    const { owner, repo } = github.context.repo;

    const { data: pullRequests } = await octokit.rest.pulls.list({
      owner,
      repo,
      state: 'open',
    });

    for (const pr of pullRequests) {
      const { data: pullRequest } = await octokit.rest.pulls.get({
        owner,
        repo,
        pull_number: pr.number,
      });

      const hasConflict = pullRequest.mergeable === false;
      const currentLabels = pullRequest.labels.map(l => l.name);
      const hasConflictLabel = currentLabels.includes(labelName);

      if (hasConflict && !hasConflictLabel) {
        core.info(`Conflict detected in PR #${pr.number}. Adding label and comment.`);
        
        await octokit.rest.issues.addLabels({
          owner,
          repo,
          issue_number: pr.number,
          labels: [labelName],
        });

        await octokit.rest.issues.createComment({
          owner,
          repo,
          issue_number: pr.number,
          body: commentBody,
        });
      } else if (!hasConflict && hasConflictLabel) {
        core.info(`Conflict resolved in PR #${pr.number}. Removing label.`);
        await octokit.rest.issues.removeLabel({
          owner,
          repo,
          issue_number: pr.number,
          name: labelName,
        });
      }
    }
  } catch (error) {
    core.setFailed(error.message);
  }
}

run();
