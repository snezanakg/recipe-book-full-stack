import { test, expect } from '@playwright/test'

test('should display the recipes page', async ({ page }) => {
    await page.goto('http://localhost:5173')
    await expect(page.getByRole('heading', { name: 'All Recipes' })).toBeVisible();
});
  


test('should show no recipes for an invalid search',async({ page})=>{
    await page.goto('http://localhost:5173')
    await page.getByPlaceholder('Search recipes',{
        exact:false
    }).fill('xyz123')
    await expect(page.getByText('No recipes found')).toBeVisible()
})

test('should clear search filters', async ({ page }) => {
    await page.goto('http://localhost:5173')
    await page.getByPlaceholder('Search recipes', {
        exact: false
    }).fill('xyz123')
    await page.getByRole('button', { name: 'Clear all filters'}).click()
    await expect(page.getByText('No recipes found')).not.toBeVisible()
})