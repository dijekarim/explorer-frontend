<script setup lang="ts">
import type { FolderTreeNode } from '~/types/folder'

const props = defineProps<{
  folder: FolderTreeNode
}>()

const emit = defineEmits<{
  (e: 'create', type: 'FOLDER' | 'FILE', parentId: string): void
  (e: 'rename', id: string): void
  (e: 'delete', id: string): void
}>()

const handleCreate = (type: 'FOLDER' | 'FILE') => {
  emit('create', type, props.folder.id)
}

const handleRename = () => {
  emit('rename', props.folder.id)
}

const handleDelete = () => {
  emit('delete', props.folder.id)
}
</script>

<template>
  <div
    class="group relative flex flex-col items-center p-4 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all duration-200 cursor-pointer"
  >
    <!-- Folder/File Icon -->
    <div
      class="w-16 h-16 flex items-center justify-center rounded-lg mb-3"
      :class="folder.type === 'FOLDER' ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-blue-100 dark:bg-blue-900/30'"
    >
      <UIcon
        :name="folder.type === 'FOLDER' ? 'i-lucide-folder' : 'i-lucide-file'"
        class="w-8 h-8"
        :class="folder.type === 'FOLDER' ? 'text-amber-500' : 'text-blue-500'"
      />
    </div>
    
    <!-- Name -->
    <span class="text-sm font-medium text-gray-700 dark:text-gray-300 text-center truncate max-w-full">
      {{ folder.name }}
    </span>
    
    <!-- Type Badge -->
    <UBadge
      :color="folder.type === 'FOLDER' ? 'amber' : 'blue'"
      variant="subtle"
      size="xs"
      class="mt-2"
    >
      {{ folder.type }}
    </UBadge>
    
    <!-- Children Count -->
    <span v-if="folder.type === 'FOLDER' && folder.children.length > 0" class="text-xs text-gray-500 dark:text-gray-400 mt-1">
      {{ folder.children.length }} items
    </span>
    
    <!-- Actions Overlay -->
    <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
      <UDropdownMenu :items="[
        {
          label: 'Create Folder',
          icon: 'i-lucide-folder-plus',
          onSelect: () => handleCreate('FOLDER')
        },
        {
          label: 'Create File',
          icon: 'i-lucide-file-plus',
          onSelect: () => handleCreate('FILE')
        },
        { type: 'separator' },
        {
          label: 'Rename',
          icon: 'i-lucide-edit',
          onSelect: handleRename
        },
        {
          label: 'Delete',
          icon: 'i-lucide-trash-2',
          color: 'error',
          onSelect: handleDelete
        }
      ]">
        <UButton
          icon="i-lucide-more-horizontal"
          variant="ghost"
          size="sm"
          class="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm"
        />
      </UDropdownMenu>
    </div>
  </div>
</template>
