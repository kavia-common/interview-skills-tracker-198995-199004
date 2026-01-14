#!/bin/bash
cd /home/kavia/workspace/code-generation/interview-skills-tracker-198995-199004/frontend_react_app
npm run build
EXIT_CODE=$?
if [ $EXIT_CODE -ne 0 ]; then
   exit 1
fi

