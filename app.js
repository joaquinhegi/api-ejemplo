const express = require('express') //require --> commandJS
const crypto = require("node:crypto");
const movies = require('./movies.json');
const { validateMovie, validatePartialMovie } = require('./schemas/movies');

const app = express()
app.disable('x-powered-by')
app.use(express.json())

app.get('/movies',(req,res) => {
    const {genre} = req.query
    if (genre){
        const filterdMovies = movies.filter(
            movie => movie.genre.some(g => g.toLocaleLowerCase() == genre.toLocaleLowerCase())
        )
        return res.json(filterdMovies)
    }
    res.json(movies)    
})

app.get('/movies/:id',(req,res) => {
    const {id} = req.params
    const movie = movies.find(movie => movie.id == id)
    res.json(movie)
})

app.post('/movies',(req,res)=>{    
    const result = validateMovie(req.body)

    if (result.error) {
    // 400 (Bad Request) es más correcto que 404
        return res.status(400).json({ error: JSON.parse( result.error) })
    // si usas Zod/safeParse: return res.status(400).json({ error: result.error.issues })
    }

    const newMovie = {
        id: crypto.randomUUID(),
        ...result.data 
    }
    //Esto no seria un REST, porque estamos guardo
    //el estado de la aplicacion en memoria
    movies.push(newMovie)
    res.status(201).json(newMovie)
})

app.patch('/movies/:id',(req,res)=>{
    const result = validatePartialMovie(req.body)

    if(!result.success){
        return res.status(400).json({error: JSON.parse(result.error.message)})
    }

    const {id} = req.params
    const movieIndex = movies.findIndex(movie => movie.id == id)

    if(movieIndex === -1){
        return res.status(404).json({message: 'Movie not found'})
    }

    const updateMovie = {
        ...movies[movieIndex],
        ...result.data
    }

    movies[movieIndex] = updateMovie

    return res.json(updateMovie)
})

app.delete('/movies/:id', (req, res) => {
  const { id } = req.params
  const movieIndex = movies.findIndex(movie => movie.id === id)

  if (movieIndex === -1) {
    return res.status(404).json({ message: 'Movie not found' })
  }

  movies.splice(movieIndex, 1)

  return res.json({ message: 'Movie deleted' })
})

const PORT = process.env.PORT ?? 1234

app.listen(PORT, () => { 
    console.log(`server listening on port http://localhost:${PORT}`)
})