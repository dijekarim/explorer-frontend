export type FolderType = 'FOLDER' | 'FILE'

export interface Folder {
  id: string
  name: string
  type: FolderType
  parentId: string | null
  createdAt: Date
  updatedAt: Date
}

export interface FolderTreeNode extends Folder {
  children: FolderTreeNode[]
}

export interface CreateFolderInput {
  name: string
  type: FolderType
  parentId?: string
}

export interface UpdateFolderInput {
  name?: string
  type?: FolderType
  parentId?: string | null
}

export interface FolderBreadcrumb {
  id: string
  name: string
}

