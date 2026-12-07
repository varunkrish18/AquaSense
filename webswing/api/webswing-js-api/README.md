# Webswing API

NPM module for easier integration of Webswing  to javascript/typescript projects

It allows easier integration of Webswing into the existing web project. Module saves time for developers and it has typescript declarations.

**Requirements**: This module works with Webswing 22.2 and newer. Please use the latest respective major version of this module matching your Webswing server installation.

For further details please see: https://www.webswing.org/docs/latest/integrate/javascript-api

## Installation

```bash
npm install webswing-api
```

## Basic Usage 

```js
import { getWebswingApi } from 'webswing-api'

getWebswingApi("http://localhost:8080/webswing-demo").then((api) => {
    api.bootstrap(document.getElementById('rootElement'))
})
```

The `getWebswingApi` function asynchronously loads the Webswing JavaScript client from the Webswing server identified by the `connectionUrl` parameter. When the client is loaded, it returns an API object that can bootstrap a Webswing view into a DOM element. 
