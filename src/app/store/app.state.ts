import { AuthState } from './auth/auth.state';
import { ProjectState } from './project/project.state';

export interface AppState {
  auth: AuthState;
  project: ProjectState;
}

export const initialState: AppState = {
  auth: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
    error: null
  },
  project: {
    projects: [],
    currentProject: null,
    tasks: [],
    loading: false,
    error: null
  }
};

