import assert from 'node:assert/strict'
import test from 'node:test'
import { getKnowledgeConsoleData, CURATED_READING_PATHS } from '../src/lib/knowledge.ts'

test('knowledge aggregation yields complete data structures', () => {
  const data = getKnowledgeConsoleData()

  assert.equal(
    data.readingPaths,
    CURATED_READING_PATHS,
    'knowledge data should expose the curated reading path constants'
  )

  // Verify topics
  assert.ok(Array.isArray(data.topics), 'topics must be an array')
  assert.ok(data.topics.length > 0, 'must aggregate at least one topic')
  
  for (const topic of data.topics) {
    assert.ok(topic.slug, 'topic must have slug')
    assert.ok(topic.title, 'topic must have title')
    assert.ok(topic.titleZh, 'topic must have titleZh')
    assert.equal(typeof topic.postCount, 'number', 'postCount must be a number')
    assert.equal(typeof topic.projectCount, 'number', 'projectCount must be a number')
    assert.ok(Array.isArray(topic.connectedPostSlugs), 'connectedPostSlugs must be an array')
    assert.ok(Array.isArray(topic.connectedProjectSlugs), 'connectedProjectSlugs must be an array')
  }

  // Verify curated reading paths
  assert.ok(Array.isArray(data.readingPaths), 'readingPaths must be an array')
  assert.equal(data.readingPaths.length, 3, 'should have exactly 3 curated reading paths')
  
  for (const path of data.readingPaths) {
    assert.ok(path.slug, 'reading path must have slug')
    assert.ok(path.title, 'reading path must have title')
    assert.ok(path.titleZh, 'reading path must have titleZh')
    assert.ok(Array.isArray(path.steps), 'steps must be an array')
    assert.ok(path.steps.length > 0, 'should have at least one step in reading path')
    
    for (const step of path.steps) {
      assert.ok(['blog', 'project', 'topic'].includes(step.type), 'step type must be blog, project, or topic')
      assert.ok(step.slug, 'step must have slug')
      assert.ok(step.title, 'step must have title')
      assert.ok(step.titleZh, 'step must have titleZh')
    }
  }

  // Verify recent updates
  assert.ok(Array.isArray(data.recentUpdates), 'recentUpdates must be an array')
  assert.ok(data.recentUpdates.length > 0, 'recentUpdates should have items')
  
  for (const item of data.recentUpdates) {
    assert.ok(['blog', 'project'].includes(item.type), 'item type must be blog or project')
    assert.ok(item.slug, 'recent update item must have slug')
    assert.ok(item.title, 'recent update item must have title')
    assert.ok(item.date, 'recent update item must have date')
  }
})
