#!/bin/sh

# Function to register git hooks
register_git_hooks() {
  echo "** Registering git hooks..."
  ./register-git-hooks.sh
}

# Function to check code format with prettier
check_code_format() {
  echo "** Running prettier check..."
  npx prettier . --check --ignore-unknown
}

# Function to validate the content data files
validate_content() {
  echo "** Validating content data..."
  node scripts/validate-content.js
}

# Function to copy the compiled Java samples into the app
build_samples() {
  echo "** Building samples..."
  node scripts/build-samples.js
}

# Function to download and check the Javadoc jars, then turn them into the
# API data (see scripts/fetch-javadoc.js and scripts/build-api.js)
build_api() {
  echo "** Building API data..."
  NODE_USE_ENV_PROXY=1 node scripts/fetch-javadoc.js && node scripts/build-api.js
}

# Function to turn the guides in docs/ into page data (see scripts/build-docs.js)
build_docs() {
  echo "** Building guides..."
  node scripts/build-docs.js
}

# Function to generate routes.txt from base routes + content
build_routes() {
  echo "** Building routes.txt..."
  node scripts/build-routes.js
}

# Function to generate src/sitemap.xml from base sitemap + content
build_sitemap() {
  echo "** Building sitemap.xml..."
  node scripts/build-sitemap.js
}

# Function to build the node project
build_project() {
  echo "** Building project..."
  ng build
}

# Main function to orchestrate the steps
main() {
  if register_git_hooks && \
     check_code_format && \
     validate_content && \
     build_samples && \
     build_api && \
     build_docs && \
     build_routes && \
     build_sitemap && \
     build_project; then
    echo "Build Succeeded"
    exit 0
  else
    echo "Build Failed"
    exit 255
  fi
}

# Execute the main function
main
