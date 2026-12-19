# Network Practical Notes: Kisan Bazaar Website

These notes explain the Network panel observations from the Kisan Bazaar
single-page website screenshots.

**Live resource shown in DevTools**

`https://jawlogg.github.io/kisanbazaar/data.json`

### inspect network


![inspect network](https://github.com/user-attachments/assets/70433294-fb87-49ad-8ebc-b9d20fb2dc40)

The browser's Network panel shows a successful `fetch` request for
`data.json`, initiated by `script.js:198`.

-----------------------------------------------------------------------------------------------------------------------------------------------

### response_header


![inspect network](https://github.com/user-attachments/assets/85e0ec9f-e878-4c23-a543-7f8ba83f2067)


### response_header 


![inspect network](https://github.com/user-attachments/assets/b188b622-dcb8-4e5d-a487-e6a6fe0b1a70)


### json_data


![inspect network](https://github.com/user-attachments/assets/34a377e1-f826-4ec4-aae0-65d806dcc642)


### json_data


![inspect network](https://github.com/user-attachments/assets/4dc6fcf7-fd16-48c4-b010-d6fba365c4ff)


-----------------------------------------------------------------------------------------------------------------------------------------------

## 1. Three important HTTP response headers

HTTP response headers are metadata sent by a server with its response.
They tell the browser how to interpret and handle the returned resource.

### 1.1 Content-Type

**Observed value:** `application/json; charset=utf-8`

-   `application/json` means the response body contains JSON data.
-   `charset=utf-8` specifies the character encoding.
-   In this example, the requested `data.json` file contains product
    records such as names, prices, units and availability.

### 1.2 Cache-Control

**Observed value:** `max-age=600`

-   `Cache-Control` gives caching instructions.
-   `max-age=600` means the response can be considered fresh for 600
    seconds (10 minutes).
-   While the response remains fresh, the browser can reuse its cached
    copy instead of requesting the resource again.

### 1.3 Access-Control-Allow-Origin

**Observed value:** `*`

-   This header is related to Cross-Origin Resource Sharing (CORS).
-   `*` means any origin is allowed to read the response, subject to
    other browser security rules.
-   It is useful when JavaScript on one origin needs to fetch a resource
    from another origin.

## 2. Second load and caching

### First load

1.  The user opens the website.
2.  JavaScript requests `data.json`.
3.  GitHub Pages returns the JSON response.
4.  The browser can store a copy in its cache.

### Second load

1.  The user reloads the website.
2.  The browser checks whether a cached copy is still fresh.
3.  The `Cache-Control: max-age=600` header allows the response to
    remain fresh for up to 10 minutes.
4.  If the cached response is still fresh, the browser can reuse it
    without downloading it again.

### Evidence in the screenshot

The Network panel shows:

-   **Name:** `data.json`
-   **Status:** `200`
-   **Type:** `fetch`
-   **Size:** `(disk cache)`
-   **Time:** `4 ms`


## 3. Anatomy of the live URL

The URL shown in the screenshot is:

`https://jawlogg.github.io/kisanbazaar/data.json`

  -----------------------------------------------------------------------
  URL part                Value                   Explanation
  ----------------------- ----------------------- -----------------------
  Protocol / scheme       `https://`              Secure HTTP
                                                  communication using
                                                  encryption.

  Hostname                `jawlogg.github.io`     The host serving the
                                                  website; GitHub Pages
                                                  provides the hosting.

  Path                    `/kisanbazaar/`         The project website
                                                  path on the host.

  Resource / filename     `data.json`             The JSON file requested
                                                  by the browser.
  -----------------------------------------------------------------------

## 4. DNS lookup using `nslookup`

**DNS** stands for Domain Name System. It translates human-readable
domain names into IP addresses that computers use to communicate.

For this website, the domain to look up is `jawlogg.github.io`.

### macOS or Linux

Open Terminal and run:

``` bash
nslookup jawlogg.github.io
```

### Example of the kind of output

``` text
Server:		1.1.1.1
Address:	1.1.1.1#53

Non-authoritative answer:
Name:	jawlogg.github.io
Address: 185.199.108.153
Name:	jawlogg.github.io
Address: 185.199.109.153
Name:	jawlogg.github.io
Address: 185.199.110.153
Name:	jawlogg.github.io
Address: 185.199.111.153
```

## 5. Is the website static or dynamic?

This is a **static website hosted on GitHub Pages**: the HTML, CSS, JavaScript, and JSON file are served as files, and there is no server-side
 application or database processing requests. The browser runs JavaScript to filter records and stores user-added records and favourites in that 
 browser's `localStorage`. That makes the page interactive, but does not make the hosting backend a dynamic server application.
