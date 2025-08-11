# Task Board Api

This is a Real time task management project  back-end with Node.js, express,  mongodb, Redis and socket.io.

Redis: it uses for caching the data so we didn't want to go and fetch the data from the database
Socket.io: It uses for real-time updation


✅ Use npm run dev to start

# Api Endpoints

# First API : Board creating api
1. First i created a api for creating the board . In that creating board api we want can send datas in the body title and members list.
2. After creating the board we will get the response unique mongodb_id, title, array of members and created at . These are the data we will get  in the response

# Second API : Task creating api
1. We want to send the title , description and the status of the task after sending to the api it will create a new task for that baord.
2. In the params we want to give the exact board id . 
3. After creation it will send the response as the mongodb_id, boardId, title, description, status and createdAt

# Third API: fetching the Task
1. Just send the boardId in params we will get the tasks


# Redis Caching

1. The redis uses for the performance make better. when we create a task the server will create the cachey key on the board id . 
2. It will caches the data .when we fetch the data first it will check to the cache if the fetching data is maches then the data will return from cached data.
3. If you create a new task the cached data will delete and it will cache the new created data .


# Socket.io

1. This is using for the real time updation.
2. When we create a new task in a board in that all board members can see the real time itself 

# POSTMAN
1. It uses for the api is working properly