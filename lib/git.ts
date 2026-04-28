import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

export async function commitChanges(message: string): Promise<{ success: boolean; message: string }> {
  try {
    const repoPath = process.cwd();
    
    // Stage the changes
    execSync('git add .', { cwd: repoPath, stdio: 'pipe' });
    
    // Check if there are changes to commit
    const status = execSync('git status --porcelain', { cwd: repoPath }).toString();
    if (!status.trim()) {
      return { success: true, message: 'No changes to commit' };
    }
    
    // Commit the changes
    execSync(`git commit -m "${message}"`, { cwd: repoPath, stdio: 'pipe' });
    
    return { success: true, message: `Committed: ${message}` };
  } catch (error) {
    return { success: false, message: `Git error: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}

export async function pushChanges(): Promise<{ success: boolean; message: string }> {
  try {
    const repoPath = process.cwd();
    
    // Get the current branch
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: repoPath }).toString().trim();
    
    // Push to remote
    execSync(`git push origin ${branch}`, { cwd: repoPath, stdio: 'pipe' });
    
    return { success: true, message: `Pushed to origin/${branch}` };
  } catch (error) {
    return { success: false, message: `Push error: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}

export async function getGitStatus(): Promise<{
  branch: string;
  hasChanges: boolean;
  changeCount: number;
  lastCommit: string | null;
}> {
  try {
    const repoPath = process.cwd();
    
    const branch = execSync('git rev-parse --abbrev-ref HEAD', { cwd: repoPath }).toString().trim();
    const status = execSync('git status --porcelain', { cwd: repoPath }).toString();
    const changeCount = status.split('\n').filter(line => line.trim()).length;
    
    let lastCommit = null;
    try {
      lastCommit = execSync('git log -1 --pretty=format:%B', { cwd: repoPath }).toString().trim();
    } catch {
      // No commits yet
    }
    
    return {
      branch,
      hasChanges: changeCount > 0,
      changeCount,
      lastCommit,
    };
  } catch (error) {
    return {
      branch: 'unknown',
      hasChanges: false,
      changeCount: 0,
      lastCommit: null,
    };
  }
}
