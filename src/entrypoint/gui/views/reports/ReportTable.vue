<script setup lang="ts">
defineProps<{
  headers: string[];
  rows: Array<Array<string | number>>;
  numeric?: boolean[];
}>();
</script>
<template>
  <div class="report-table-wrap">
    <table class="report-table">
      <thead>
        <tr>
          <th v-for="(header, index) in headers" :key="header" :class="{ numeric: numeric?.[index] }">
            {{ header }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, rowIndex) in rows" :key="rowIndex">
          <td v-for="(cell, cellIndex) in row" :key="cellIndex" :class="{ numeric: numeric?.[cellIndex] }">
            {{ cell }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
