import React, { useState, useEffect } from "react";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCard from "./components/MovieCard";
import { useDebounce} from "react-use";
import { updateSearchCount } from "./appwrite";

const API_KEY = import.meta.env.VITE_TMBD_API_KEY;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${API_KEY}`,
  },
};

const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLaoding] = useState(true);
  const [debounceSearchTerm, setDebounceSearchTerm] = useState('');  


 useDebounce(() => setDebounceSearchTerm(searchTerm), 700, [searchTerm])

  const fetchMovies = async (query = "") => {
    setIsLaoding(true);
    setErrorMessage("");
    try {
      const endpoint = query ?
       `/api/search//movie?query=${encodeURIComponent(query)}`
       :"/api/discover/movie?sort_by=popularity.desc";
      const response = await fetch(endpoint, API_OPTIONS);
      if (!response) {
        throw new Error("Could not fetch the movie");
      }
      const data = await response.json();

      if (data.Response === "False") {
        setErrorMessage(data.Error || "No movies found");
        setMovieList([]);
        return;
      }
      setMovieList(data.results || []);
        if(query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
        }
      setIsLaoding(false);
    } catch (error) {
      console.error(`Error fetching movies : ${error.message}`);
      setErrorMessage("Error Fetching Movies! Please Try again later.");
    } finally {
      setIsLaoding(false);
    }
  };

  useEffect(() => {
    fetchMovies(debounceSearchTerm);
  }, [debounceSearchTerm ]);
  return (
    <main>
      <div className="pattern" />
      <div className="wrapper">
        <header>
          <h1>
            <img src="./hero.png" alt="" />
            Find <span className="text-gradient">Movies </span>
            You'll Enjoy Without the Hassle
          </h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>
        <section className="all-movies">
          <h2 className = "mt-[40px]">All Movies</h2>
          {isLoading ? (
           <Spinner/>
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => {
                return (
              console.log(movie),
              <MovieCard movie={movie} key={movie.id} />



                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default App;


