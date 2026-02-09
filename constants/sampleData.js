export const SAMPLE_SMELLS_DATA = [
  {
    message: 'Unused import should be removed',
    component: 'applaunch_IN_arkclam_admin_nextjs_repo:app/components/category-management/courses/CourseBasicForm.jsx',
    line: 15,
    severity: 'info',
    rule: 'javascript:S1128'
  },
  {
    message: 'Variable name should be camelCase',
    component: 'my_project_repo:src/utils/helpers.js',
    line: 23,
    severity: 'minor',
    rule: 'javascript:S117'
  },
  {
    message: 'Missing JSDoc comment',
    component: 'applaunch_IN_super_admin_repo:src/services/api.js',
    line: 45,
    severity: 'info',
    rule: 'javascript:S1135'
  },
  {
    message: 'Function has too many parameters',
    component: 'shared_repo:app/utils/validation.js',
    line: 12,
    severity: 'major',
    rule: 'javascript:S107'
  },
  {
    message: 'Use const instead of var',
    component: 'legacy_app:components/Header.jsx',
    line: 8,
    severity: 'minor',
    rule: 'javascript:S6502'
  }
]

export const EXAMPLE_DUPLICATIONS_PAYLOAD = {
  duplications: [
    {
      blocks: [
        { from: 53, size: 28, _ref: '1' },
        { from: 22, size: 28, _ref: '2' }
      ]
    }
  ],
  files: {
    '1': {
      key: 'applaunch_IN_xtra_coaches_reactjs_repo:app/services/authApi.js',
      name: 'app/services/authApi.js',
      uuid: 'AZk86WnXwfz5kQs3JVnQ',
      project: 'applaunch_IN_xtra_coaches_reactjs_repo',
      projectUuid: 'AZkpAHmlQ-cK5nYoUXr9',
      projectName: 'xtra_coaches_reactjs_repo',
      branch: 'bugfix/XC-17'
    },
    '2': {
      key: 'applaunch_IN_xtra_coaches_reactjs_repo:app/hooks/useAuthApi.js',
      name: 'app/hooks/useAuthApi.js',
      uuid: 'AZk86WnXwfz5kQs3JVnA',
      project: 'applaunch_IN_xtra_coaches_reactjs_repo',
      projectUuid: 'AZkpAHmlQ-cK5nYoUXr9',
      projectName: 'xtra_coaches_reactjs_repo',
      branch: 'bugfix/XC-17'
    }
  }
}

export const EXAMPLE_DUPLICATIONS_INPUT_STRING = JSON.stringify(EXAMPLE_DUPLICATIONS_PAYLOAD, null, 2)
