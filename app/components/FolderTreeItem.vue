<script setup lang="ts">
import type { FolderTreeNode } from '~/types/folder'

const props = defineProps<{
  folder: FolderTreeNode
  selectedId: string | null
  expandedFolders: Set<string>
  depth?: number
}>()

const emit = defineEmits<{
  (e: 'select', id: string): void
  (e: 'toggle', id: string): void
  (e: 'create', type: 'FOLDER' | 'FILE', parentId: string): void
  (e: 'rename', id: string): void
  (e: 'delete', id: string): void
}>()

const depth = computed(() => props.depth || 0)
const isExpanded = computed(() => props.expandedFolders.has(props.folder.id))
const isSelected = computed(() => props.selectedId === props.folder.id)
const hasChildren = computed(() => props.folder.children.length > 0)

const handleClick = () => {
  emit('select', props.folder.id)
}

const handleToggle = (e: MouseEvent) => {
  e.stopPropagation()
  emit('toggle', props.folder.id)
}
</script>

<template>
  <div>
    <div
      class="flex items-center gap-1 px-2 py-1.5 rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
      :class="{ 'bg-primary-50 dark:bg-primary-950 text-primary-600': isSelected }"
      :style="{ paddingLeft: `${depth * 12 + 8}px` }"
      @click="handleClick"
    >
      <!-- Expand/Collapse Button -->
      <UButton
        v-if="hasChildren"
        :icon="isExpanded ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'"
        variant="ghost"
        size="xs"
        class="w-5 h-5 -ml-1"
        @click="handleToggle"
      />
      <span
        v-else
        class="w-5"
      />

      <!-- Folder Icon -->
      <UIcon
        :name="folder.type === 'FOLDER' ? 'i-lucide-folder' : 'i-lucide-file'"
        class="w-4 h-4 text-gray-500 dark:text-gray-400"
        :class="{ 'text-primary-500': isSelected }"
      />

      <!-- Name -->
      <span class="flex-1 text-sm truncate">{{ folder.name }}</span>

      <!-- Actions (visible on hover) -->
      <UDropdownMenu
        :items="[
          {
            label: 'Create Folder',
            icon: 'i-lucide-folder-plus',
            onSelect: () => emit('create', 'FOLDER', folder.id)
          },
          {
            label: 'Create File',
            icon: 'i-lucide-file-plus',
            onSelect: () => emit('create', 'FILE', folder.id)
          },
          { type: 'separator' },
          {
            label: 'Rename',
            icon: 'i-lucide-edit',
            onSelect: () => emit('rename', folder.id)
          },
          {
            label: 'Delete',
            icon: 'i-lucide-trash-2',
            color: 'error',
            onSelect: () => emit('delete', folder.id)
          }
        ]"
      >
        <UButton
          icon="i-lucide-more-vertical"
          variant="ghost"
          size="xs"
          class="opacity-0 group-hover:opacity-100 w-5 h-5"
        />
      </UDropdownMenu>
    </div>

    <!-- Children -->
    <div v-if="isExpanded && hasChildren">
      <FolderTreeItem
        v-for="child in folder.children"
        :key="child.id"
        :folder="child"
        :selected-id="selectedId"
        :expanded-folders="expandedFolders"
        :depth="depth + 1"
        @select="(id) => emit('select', id)"
        @toggle="(id) => emit('toggle', id)"
        @create="(type, parentId) => emit('create', type, parentId)"
        @rename="(id) => emit('rename', id)"
        @delete="(id) => emit('delete', id)"
      />
    </div>
  </div>
</template>
