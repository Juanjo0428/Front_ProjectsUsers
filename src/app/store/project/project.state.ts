import { Project } from '../../shared/models/project.model';
import { Task } from '../../shared/models/task.model';

export interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

export const initialProjectState: ProjectState = {
  projects: [],
  currentProject: null,
  tasks: [],
  loading: false,
  error: null
};

