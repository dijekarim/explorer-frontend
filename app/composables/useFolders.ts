import type { Folder, FolderTreeNode, CreateFolderInput, UpdateFolderInput, FolderBreadcrumb } from '~/types/folder'

const API_BASE = 'http://localhost:3000/api/v1/folders'

export const useFolders = () => {
  const toast = useToast()
  const folders = ref<Folder[]>([])
  const folderTree = ref<FolderTreeNode[]>([])
  const currentFolder = ref<Folder | null>(null)
  const breadcrumbs = ref<FolderBreadcrumb[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Fetch all folders
  const fetchFolders = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder[]>(API_BASE)
      folders.value = response
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch folders'
      console.error('Error fetching folders:', e)
    } finally {
      loading.value = false
    }
  }

  // Fetch folder tree
  const fetchFolderTree = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<FolderTreeNode[]>(`${API_BASE}/tree`)
      folderTree.value = response
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch folder tree'
      console.error('Error fetching folder tree:', e)
    } finally {
      loading.value = false
    }
  }

  // Fetch root folders
  const fetchRootFolders = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder[]>(`${API_BASE}/root`)
      folders.value = response
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch root folders'
      console.error('Error fetching root folders:', e)
    } finally {
      loading.value = false
    }
  }

  // Fetch folder by ID
  const fetchFolderById = async (id: string) => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder>(`${API_BASE}/${id}`)
      currentFolder.value = response
      return response
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch folder'
      console.error('Error fetching folder:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  // Fetch child folders
  const fetchChildFolders = async (parentId: string) => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder[]>(`${API_BASE}/${parentId}/children`)
      return response
    } catch (e: any) {
      error.value = e.message || 'Failed to fetch child folders'
      console.error('Error fetching child folders:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  // Create folder
  const createFolder = async (input: CreateFolderInput) => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder>(API_BASE, {
        method: 'POST',
        body: input
      })
      await fetchFolderTree()
      toast.add({ title: 'Success', description: `${input.type === 'FOLDER' ? 'Folder' : 'File'} created successfully` })
      return response
    } catch (e: any) {
      error.value = e.message || 'Failed to create folder'
      toast.add({ title: 'Error', description: error.value, color: 'error' })
      return null
    } finally {
      loading.value = false
    }
  }

  // Update folder
  const updateFolder = async (id: string, input: UpdateFolderInput) => {
    loading.value = true
    error.value = null
    try {
      const response = await $fetch<Folder>(`${API_BASE}/${id}`, {
        method: 'PATCH',
        body: input
      })
      await fetchFolderTree()
      toast.add({ title: 'Success', description: 'Folder updated successfully' })
      return response
    } catch (e: any) {
      error.value = e.message || 'Failed to update folder'
      toast.add({ title: 'Error', description: error.value, color: 'error' })
      return null
    } finally {
      loading.value = false
    }
  }

  // Delete folder
  const deleteFolder = async (id: string) => {
    loading.value = true
    error.value = null
    try {
      await $fetch(`${API_BASE}/${id}`, {
        method: 'DELETE'
      })
      await fetchFolderTree()
      toast.add({ title: 'Success', description: 'Folder deleted successfully' })
      return true
    } catch (e: any) {
      error.value = e.message || 'Failed to delete folder'
      toast.add({ title: 'Error', description: error.value, color: 'error' })
      return false
    } finally {
      loading.value = false
    }
  }

  // Build breadcrumbs from folder tree for a specific folder
  const buildBreadcrumbs = (folderId: string | null): FolderBreadcrumb[] => {
    const result: FolderBreadcrumb[] = []
    
    const findPath = (nodes: FolderTreeNode[], targetId: string | null, path: FolderBreadcrumb[]): boolean => {
      if (targetId === null) {
        return true
      }
      
      for (const node of nodes) {
        if (node.id === targetId) {
          path.push({ id: node.id, name: node.name })
          return true
        }
        if (node.children.length > 0) {
          path.push({ id: node.id, name: node.name })
          if (findPath(node.children, targetId, path)) {
            return true
          }
          path.pop()
        }
      }
      return false
    }

    // Build path from root to target
    const path: FolderBreadcrumb[] = [{ id: 'root', name: 'Home' }]
    findPath(folderTree.value, folderId, path)
    
    return path
  }

  return {
    // State
    folders,
    folderTree,
    currentFolder,
    breadcrumbs,
    loading,
    error,
    // Actions
    fetchFolders,
    fetchFolderTree,
    fetchRootFolders,
    fetchFolderById,
    fetchChildFolders,
    createFolder,
    updateFolder,
    deleteFolder,
    buildBreadcrumbs
  }
}
