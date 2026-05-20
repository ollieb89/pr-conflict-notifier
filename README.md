# PR Conflict Notifier

Checks for merge conflicts in open PRs and notifies via comment or label.

## Usage

```yaml
uses: ollieb89/pr-conflict-notifier@v1
with:
  github_token: ${{ secrets.GITHUB_TOKEN }}
  label_name: 'conflict'
  comment_body: 'This PR has merge conflicts. Please resolve them to continue.'
```
