import { ActionReducerMap } from '@ngrx/store';
import { AppState } from './app.state';
import { authReducer } from './auth/auth.reducer';
import { projectReducer } from './project/project.reducer';

export const appReducer: ActionReducerMap<AppState> = {
  auth: authReducer,
  project: projectReducer
};

