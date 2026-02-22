<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useFolders } from '~/composables/useFolders'
import type { FolderTreeNode } from '~/types/folder'

const {
  folderTree,
  loading,
  fetchFolderTree,
  createFolder,
  deleteFolder,
  updateFolder
} = useFolders()

const isSidebarOpen = ref(true)
const selectedFolderId = ref<string | null>(null)
const expandedFolders = ref<Set<string>>(new Set())

// Rename modal
const isRenameModalOpen = ref(false)
const renameFolderId = ref<string | null>(null)
const renameName = ref('')

// Initialize - fetch folder tree on mount
onMounted(() => {
  fetchFolderTree()
  // Add keyboard shortcuts
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// Keyboard shortcuts
const handleKeydown = (e: KeyboardEvent) => {
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'n') {
      e.preventDefault()
      if (e.shiftKey) {
        handleCreateFolder('FILE')
      } else {
        handleCreateFolder('FOLDER')
      }
    }
  } else if (e.key === 'Delete') {
    if (selectedFolderId.value && selectedFolderId.value !== 'root') {
      handleDeleteFolder(selectedFolderId.value)
    }
  } else if (e.key === 'F2') {
    if (selectedFolderId.value && selectedFolderId.value !== 'root') {
      handleRenameFolder(selectedFolderId.value)
    }
  }
}

// Toggle folder expansion in sidebar
const toggleFolder = (folderId: string) => {
  if (expandedFolders.value.has(folderId)) {
    expandedFolders.value.delete(folderId)
  } else {
    expandedFolders.value.add(folderId)
  }
}

// Find folder in tree
const findFolder = (nodes: FolderTreeNode[], id: string): FolderTreeNode | null => {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children.length > 0) {
      const found = findFolder(node.children, id)
      if (found) return found
    }
  }
  return null
}

// Flatten tree for display - get children of selected folder
const getCurrentFolders = (): FolderTreeNode[] => {
  if (!selectedFolderId.value || selectedFolderId.value === 'root') {
    return folderTree.value
  }

  const folder = findFolder(folderTree.value, selectedFolderId.value)
  return folder?.children || []
}

// Build breadcrumbs
const breadcrumbs = computed(() => {
  const result: { id: string, label: string, click: () => void }[] = [
    { id: 'root', label: 'Home', click: () => navigateToFolder(null) }
  ]

  if (!selectedFolderId.value || selectedFolderId.value === 'root') {
    return result
  }

  const findPath = (nodes: FolderTreeNode[], targetId: string, path: { id: string, label: string, click: () => void }[]): boolean => {
    for (const node of nodes) {
      if (node.id === targetId) {
        path.push({ id: node.id, label: node.name, click: () => navigateToFolder(node.id) })
        return true
      }
      if (node.children.length > 0) {
        path.push({ id: node.id, label: node.name, click: () => navigateToFolder(node.id) })
        if (findPath(node.children, targetId, path)) {
          return true
        }
        path.pop()
      }
    }
    return false
  }

  findPath(folderTree.value, selectedFolderId.value, result)
  return result
})

// Handle folder creation
const handleCreateFolder = async (type: 'FOLDER' | 'FILE', parentId?: string) => {
  const name = type === 'FOLDER' ? 'New Folder' : 'New File'
  await createFolder({
    name,
    type,
    parentId: parentId || selectedFolderId.value || undefined
  })
}

// Handle folder rename
const handleRenameFolder = (id: string) => {
  const folder = findFolder(folderTree.value, id)
  if (folder) {
    renameFolderId.value = id
    renameName.value = folder.name
    isRenameModalOpen.value = true
  }
}

// Save rename
const saveRename = async () => {
  if (!renameFolderId.value) return
  if (!renameName.value.trim()) return

  const result = await updateFolder(renameFolderId.value, { name: renameName.value.trim() })
  if (result) {
    isRenameModalOpen.value = false
    renameFolderId.value = null
    renameName.value = ''
  }
}

// Handle folder deletion
const handleDeleteFolder = async (id: string) => {
  await deleteFolder(id)
}

// Navigate to folder
const navigateToFolder = (folderId: string | null) => {
  selectedFolderId.value = folderId
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Header -->
    <header class="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
      <div class="flex items-center justify-between px-4 py-3">
        <div class="flex items-center gap-3">
          <UButton
            icon="i-lucide-panel-left-close"
            variant="ghost"
            size="sm"
            @click="isSidebarOpen = !isSidebarOpen"
          />
          <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
            Explorer
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <UButton
            icon="i-lucide-folder-plus"
            variant="ghost"
            size="sm"
            @click="handleCreateFolder('FOLDER')"
          >
            New Folder
          </UButton>
          <UButton
            icon="i-lucide-file-plus"
            variant="ghost"
            size="sm"
            @click="handleCreateFolder('FILE')"
          >
            New File
          </UButton>
        </div>
      </div>
    </header>

    <div class="flex">
      <!-- Sidebar -->
      <aside
        v-show="isSidebarOpen"
        class="w-64 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 min-h-[calc(100vh-65px)] transition-all duration-300"
      >
        <div class="p-3">
          <div class="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 px-2">
            Folders
          </div>

          <div
            v-if="loading"
            class="space-y-2"
          >
            <USkeleton
              v-for="i in 5"
              :key="i"
              class="h-8 w-full"
            />
          </div>

          <div
            v-else-if="folderTree.length === 0"
            class="text-sm text-gray-500 dark:text-gray-400 px-2"
          >
            No folders yet
          </div>

          <nav
            v-else
            class="space-y-1"
          >
            <!-- Root items -->
            <UButton
              variant="ghost"
              class="w-full justify-start text-left"
              :class="{ 'bg-primary-50 dark:bg-primary-950 text-primary-600': !selectedFolderId || selectedFolderId === 'root' }"
              @click="navigateToFolder(null)"
            >
              <template #leading>
                <UIcon
                  name="i-lucide-house"
                  class="w-4 h-4"
                />
              </template>
              Home
            </UButton>

            <!-- Folder tree -->
            <template
              v-for="folder in folderTree"
              :key="folder.id"
            >
              <FolderTreeItem
                :folder="folder"
                :selected-id="selectedFolderId"
                :expanded-folders="expandedFolders"
                @select="navigateToFolder"
                @toggle="toggleFolder"
                @create="handleCreateFolder"
                @rename="handleRenameFolder"
                @delete="handleDeleteFolder"
              />
            </template>
          </nav>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 min-h-[calc(100vh-65px)]">
        <!-- Breadcrumbs -->
        <div class="border-b border-gray-200 dark:border-gray-800 px-4 py-2 bg-white dark:bg-gray-950">
          <UBreadcrumb
            :links="breadcrumbs"
          />
        </div>

        <!-- Content Area -->
        <div class="p-6">
          <div
            v-if="loading"
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            <USkeleton
              v-for="i in 8"
              :key="i"
              class="h-32 rounded-lg"
            />
          </div>

          <div
            v-else-if="getCurrentFolders().length === 0"
            class="flex flex-col items-center justify-center py-16"
          >
            <UEmpty
              description="This folder is empty"
              :actions="[
                {
                  label: 'Create Folder',
                  icon: 'i-lucide-folder-plus',
                  color: 'primary',
                  onClick: () => handleCreateFolder('FOLDER')
                },
                {
                  label: 'Create File',
                  icon: 'i-lucide-file-plus',
                  color: 'neutral',
                  onClick: () => handleCreateFolder('FILE')
                }
              ]"
            />
          </div>

          <div
            v-else
            class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            <FolderCard
              v-for="folder in getCurrentFolders()"
              :key="folder.id"
              :folder="folder"
              @click="() => { if (folder.type === 'FOLDER') navigateToFolder(folder.id) }"
              @create="handleCreateFolder"
              @rename="handleRenameFolder"
              @delete="handleDeleteFolder"
            />
          </div>
        </div>
      </main>
    </div>

    <!-- Rename Modal -->
    <UModal v-model:open="isRenameModalOpen">
      <template #content>
        <div class="p-6">
          <h3 class="text-lg font-semibold mb-4">
            Rename
          </h3>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
          <UInput
            v-model="renameName"
            autofocus
            @keyup.enter="saveRename"
          />
          <div class="flex justify-end gap-2 mt-4">
            <UButton
              variant="ghost"
              @click="isRenameModalOpen = false"
            >
              Cancel
            </UButton>
            <UButton @click="saveRename">
              Save
            </UButton>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>
